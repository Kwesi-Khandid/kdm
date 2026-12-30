// const {Pool} = require('pg');
// const db = new Pool({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   port: process.env.DB_PORT,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
//   connectionTimeoutMillis: 5000,
//   idleTimeoutMillis: 10000,
//   max: 10,
//   // Enable SSL only if connecting to a cloud DB in dev; disable for local Postgres
//   ssl: process.env.DB_HOST !== 'localhost' ? { rejectUnauthorized: false } : false

// });

// module.exports={db};

const { Pool } = require('pg');

const isLocalHost =
  process.env.DB_HOST === 'localhost' || process.env.DB_HOST === '127.0.0.1';

const useSsl =
  process.env.DB_SSL === 'true' ||
  (process.env.DB_SSL !== 'false' && !isLocalHost);

const db = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 10000,
  max: 10,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
});

db.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

module.exports = { db };