const db = require('./src/config/db');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initDb() {
  try {
    // 1. Read the SQL file
    const sqlPath = path.join(__dirname, 'database.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('⏳ Running schema creation...');
    
    // 2. Execute the query
    await db.query(sql);
    
    console.log('✅ Database tables created successfully!');
  } catch (err) {
    console.error('❌ Error creating tables:', err.message);
  } finally {
    // 3. Exit the process
    process.exit();
  }
}

initDb();