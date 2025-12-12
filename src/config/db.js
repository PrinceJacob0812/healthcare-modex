const { Pool } = require('pg');
require('dotenv').config();

const connectionString = 'postgresql://neondb_owner:npg_gD0s1dnfiqyC@ep-royal-rain-ahpofgqz-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

const pool = new Pool({
    connectionString: connectionString,
    ssl: {
        rejectUnauthorized: false // Required for Neon/Cloud DBs
    }
});

module.exports = {
    query: (text, params) => pool.query(text, params),
};