'use strict';

const { existsSync } = require('node:fs');
const { createRequire } = require('node:module');
const { resolve } = require('node:path');

const password = 'TriceHSK-Demo-2026!';
const accounts = [
  { roleId: 1, email: 'admin@demo.tricehsk.test', username: 'demo_admin', fullName: 'Quản trị viên Demo', position: null },
  { roleId: 3, email: 'teacher@demo.tricehsk.test', username: 'demo_teacher', fullName: 'Giáo viên Demo', position: 'Giáo viên tiếng Trung' },
  { roleId: 2, email: 'student@demo.tricehsk.test', username: 'demo_student', fullName: 'Học viên Demo', position: null },
];

const topic = 'Demo - Chào hỏi';
const vocabulary = [
  ['你好', 'nǐ hǎo', 'Xin chào'],
  ['谢谢', 'xièxie', 'Cảm ơn'],
  ['再见', 'zàijiàn', 'Tạm biệt'],
  ['老师', 'lǎoshī', 'Giáo viên'],
];

const questions = [
  { key: 'hsk1-greeting', text: '“你好” có nghĩa là gì?', options: ['Xin chào', 'Cảm ơn', 'Tạm biệt', 'Xin lỗi'], answer: 'A' },
  { key: 'hsk1-thanks', text: 'Chọn cách nói “Cảm ơn” trong tiếng Trung.', options: ['再见', '谢谢', '你好', '老师'], answer: 'B' },
];

function connectionOptions(env) {
  if (env.NODE_ENV === 'production') {
    throw new Error('Hãy dùng PostgreSQL local dành riêng cho demo.');
  }

  let config;
  if (env.DATABASE_URL) {
    const url = new URL(env.DATABASE_URL);
    if (!['postgresql:', 'postgres:'].includes(url.protocol)) {
      throw new Error('DATABASE_URL cần là địa chỉ PostgreSQL.');
    }
    config = {
      host: url.hostname.replace(/^\[|\]$/g, ''),
      port: Number(url.port || 5432),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      database: decodeURIComponent(url.pathname.slice(1)),
    };
  } else {
    if (env.DATABASE_TYPE && env.DATABASE_TYPE !== 'postgres') {
      throw new Error('Script demo dùng schema PostgreSQL của TriceHSK.');
    }
    config = {
      host: env.DATABASE_HOST || 'localhost',
      port: Number(env.DATABASE_PORT || 5432),
      user: env.DATABASE_USERNAME,
      password: env.DATABASE_PASSWORD,
      database: env.DATABASE_NAME,
    };
  }

  if (!['localhost', '127.0.0.1', '::1'].includes(config.host) || config.database !== 'tricehsk_demo' || !config.user ||
      !Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
    throw new Error('Hãy cấu hình PostgreSQL local với database tricehsk_demo và người dùng trong backend/.env.');
  }

  return { ...config, connectionTimeoutMillis: 5000, ssl: false };
}

async function seedAccount(db, bcrypt, account) {
  const result = await db.query(
    'SELECT "email", "username", "password", "provider", "roleId", "statusId", "deletedAt" FROM "user" WHERE lower("email") = $1 OR "username" = $2',
    [account.email, account.username],
  );
  if (result.rows.length) {
    const user = result.rows[0];
    const matches = result.rows.length === 1
      && user.email === account.email && user.username === account.username
      && user.roleId === account.roleId && user.statusId === 1
      && user.provider === 'email' && !user.deletedAt && user.password
      && await bcrypt.compare(password, user.password);
    if (!matches) {
      throw new Error('Tài khoản ' + account.email + ' có thông tin khác với bộ demo. Hãy dùng database demo riêng.');
    }
    return;
  }
  const learner = account.roleId === 2;
  await db.query(
    'INSERT INTO "user" ("email", "username", "fullName", "position", "password", "provider", "roleId", "statusId", "emailVerifiedAt", "currentHskLevel", "targetHskLevel", "dailyStudyTime") '
      + "VALUES ($1, $2, $3, $4, $5, 'email', $6, 1, now(), $7, $8, $9)",
    [account.email, account.username, account.fullName, account.position, await bcrypt.hash(password, 12), account.roleId,
      learner ? 1 : null, learner ? 2 : null, learner ? 15 : null],
  );
}

async function ensureId(db, lookup, lookupValues, insert, insertValues) {
  const existing = await db.query(lookup, lookupValues);
  if (existing.rows.length) return existing.rows[0].id;
  const created = await db.query(insert, insertValues);
  return created.rows[0].id;
}

async function seedDemo(db, bcrypt) {
  await db.query('BEGIN');
  try {
    await db.query("SELECT pg_advisory_xact_lock(hashtext('tricehsk-demo-seed'))");
    await db.query('INSERT INTO "role" ("id", "name") VALUES (1, $1), (2, $2), (3, $3) ON CONFLICT ("id") DO NOTHING',
      ['Admin', 'User', 'Teacher']);
    await db.query('INSERT INTO "status" ("id", "name") VALUES (1, $1), (2, $2), (3, $3) ON CONFLICT ("id") DO NOTHING',
      ['Active', 'Inactive', 'Pending']);
    for (const account of accounts) await seedAccount(db, bcrypt, account);

    for (const word of vocabulary) {
      await db.query(
        'INSERT INTO "vocabulary" ("hanzi", "pinyin", "meaning", "hskLevel", "topic") '
          + 'SELECT $1::varchar, $2, $3, 1, $4 WHERE NOT EXISTS (SELECT 1 FROM "vocabulary" WHERE "hanzi" = $1::varchar AND "hskLevel" = 1)',
        [...word, topic],
      );
    }

    const practiceSetId = await ensureId(db,
      'SELECT "id" FROM "practice_set" WHERE "title" = $1 AND "hskLevel" = 1 AND "deletedAt" IS NULL ORDER BY "id" LIMIT 1',
      ['[Demo] Luyện đọc - Chào hỏi HSK 1'],
      'INSERT INTO "practice_set" ("title", "topic", "skill", "hskLevel") VALUES ($1, $2, $3, 1) RETURNING "id"',
      ['[Demo] Luyện đọc - Chào hỏi HSK 1', topic, 'READING'],
    );
    const examId = await ensureId(db,
      'SELECT "id" FROM "exam" WHERE "title" = $1 AND "hskLevel" = 1 AND "deletedAt" IS NULL ORDER BY "id" LIMIT 1',
      ['[Demo] Đề làm quen HSK 1'],
      'INSERT INTO "exam" ("title", "description", "hskLevel") VALUES ($1, $2, 1) RETURNING "id"',
      ['[Demo] Đề làm quen HSK 1', 'Hai câu đọc hiểu chủ đề chào hỏi.'],
    );
    const sectionId = await ensureId(db,
      'SELECT "id" FROM "exam_section" WHERE "examId" = $1 AND "order" = 1 ORDER BY "id" LIMIT 1',
      [examId],
      'INSERT INTO "exam_section" ("examId", "title", "order") VALUES ($1, $2, 1) RETURNING "id"',
      [examId, 'Đọc hiểu'],
    );

    for (const [index, sample] of questions.entries()) {
      const questionId = await ensureId(db,
        'SELECT "id" FROM "question" WHERE "payload"->>\'demoKey\' = $1 AND "deletedAt" IS NULL ORDER BY "id" LIMIT 1',
        [sample.key],
        'INSERT INTO "question" ("type", "skill", "difficulty", "hskLevel", "payload", "correctAnswer") '
          + 'VALUES ($1, $2, 1, 1, $3::jsonb, $4::jsonb) RETURNING "id"',
        ['MULTIPLE_CHOICE', 'READING', JSON.stringify({ text: sample.text, options: sample.options, demoKey: sample.key }),
          JSON.stringify({ answer: sample.answer })],
      );
      await db.query(
        'INSERT INTO "practice_set_question" ("practiceSetId", "questionId", "order") VALUES ($1, $2, $3) '
          + 'ON CONFLICT ("practiceSetId", "questionId") DO NOTHING',
        [practiceSetId, questionId, index + 1],
      );
      await db.query(
        'INSERT INTO "exam_section_question" ("sectionId", "questionId", "order") VALUES ($1, $2, $3) '
          + 'ON CONFLICT ("sectionId", "questionId") DO NOTHING',
        [sectionId, questionId, index + 1],
      );
    }
    await db.query('COMMIT');
  } catch (error) {
    await db.query('ROLLBACK');
    throw error;
  }
}

async function migrateDemo(backendRequire, cwd, config) {
  backendRequire('reflect-metadata');
  backendRequire('ts-node').register({
    project: resolve(cwd, 'tsconfig.json'),
    transpileOnly: true,
  });
  const { DataSource } = backendRequire('typeorm');
  const migrations = resolve(__dirname, '../src/database/migrations/*.ts').replace(/\\/g, '/');
  const dataSource = new DataSource({
    type: 'postgres',
    host: config.host,
    port: config.port,
    username: config.user,
    password: config.password,
    database: config.database,
    migrations: [migrations],
    connectTimeoutMS: config.connectionTimeoutMillis,
    ssl: false,
  });
  await dataSource.initialize();
  try {
    await dataSource.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    await dataSource.runMigrations();
  } finally {
    await dataSource.destroy();
  }
}

async function run() {
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length === 1 && args[0] !== '--migrate')) {
    throw new Error('Dùng npm run seed:demo hoặc npm run seed:demo -- --migrate.');
  }
  const cwd = process.cwd();
  const envPath = resolve(cwd, '.env');
  if (existsSync(envPath)) process.loadEnvFile(envPath);
  const config = connectionOptions(process.env);
  const backendRequire = createRequire(resolve(cwd, 'package.json'));
  const { Client } = backendRequire('pg');
  const bcrypt = backendRequire('bcryptjs');
  const client = new Client(config);
  try {
    await client.connect();
    // Keep migration and seed runs serialized for this demo database.
    await client.query("SELECT pg_advisory_lock(hashtext('tricehsk-demo-seed'))");
    if (args[0] === '--migrate') await migrateDemo(backendRequire, cwd, config);
    await seedDemo(client, bcrypt);
    console.log('Dữ liệu demo đã sẵn sàng. Tài khoản:');
    for (const account of accounts) console.log(account.email);
    console.log('Mật khẩu demo: ' + password);
  } finally {
    await client.end();
  }
}

if (require.main === module) {
  run().catch((error) => {
    switch (error.code) {
      case '42P01':
      case '42703':
        console.error('Schema demo chưa đầy đủ. Hãy chạy npm run seed:demo -- --migrate.');
        break;
      case 'MODULE_NOT_FOUND':
        console.error('Chạy script từ thư mục backend đã cài dependency bằng npm install.');
        break;
      default:
        console.error('Không thể tạo dữ liệu demo. ' + error.message);
    }
    process.exitCode = 1;
  });
}
module.exports = { connectionOptions, seedDemo };
