require('dotenv').config();
const { Client } = require('pg');

async function inspect() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL
      .replace('?pgbouncer=true&sslmode=require', '')
      .replace('?pgbouncer=true', ''),
    ssl: { rejectUnauthorized: false }
  });
  await client.connect();
  const res = await client.query(
    "SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = 'public' ORDER BY table_name, ordinal_position"
  );
  const tables = {};
  for (const r of res.rows) {
    if (!tables[r.table_name]) tables[r.table_name] = [];
    tables[r.table_name].push(r.column_name);
  }
  for (const [t, cols] of Object.entries(tables)) {
    console.log(t + ': ' + cols.join(', '));
  }
  await client.end();
}
inspect().catch(console.error);
