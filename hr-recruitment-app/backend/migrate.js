require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function migrate() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL.replace('6543', '5432').replace('?pgbouncer=true&sslmode=require', '').replace('?pgbouncer=true', ''),
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('✅ Connected to database via pg module.');

    // Strip UTF-8 BOM if present (added by PowerShell Out-File)
    let sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    sql = sql.replace(/^\uFEFF/, '');
    
    // Split by statement and execute sequentially to avoid pooler multi-statement limitations
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const stmt of statements) {
      try {
        await client.query(stmt);
      } catch (err) {
        if (err.code !== '42P07') { // Ignore "relation already exists"
          console.error(`Error executing statement:\n${stmt}\n`, err.message);
          throw err;
        }
      }
    }
    
    console.log(`✅ Schema migration executed successfully (${statements.length} statements).`);
  } catch (err) {
    console.error('❌ Migration failed:', err);
  } finally {
    await client.end();
  }
}

migrate();
