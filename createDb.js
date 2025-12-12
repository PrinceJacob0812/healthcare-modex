// createDb.js
const { Client } = require('pg');
require('dotenv').config();

async function createDatabase() {
    // Connect to the default 'postgres' database first
    const client = new Client({
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: 'postgres', // We connect here to create the new one
    });

    try {
        await client.connect();
        // Create the new database
        await client.query('CREATE DATABASE healthcare_modex');
        console.log('✅ Database "healthcare_modex" created successfully!');
    } catch (err) {
        if (err.code === '42P04') {
             console.log('ℹ️ Database "healthcare_modex" already exists.');
        } else {
            console.error('❌ Error creating database:', err.message);
        }
    } finally {
        await client.end();
    }
}

createDatabase();
