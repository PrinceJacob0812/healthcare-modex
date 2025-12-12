const db = require('./src/config/db');
const bcrypt = require('bcryptjs');

async function seed() {
    try {
        // Create a Doctor User
        const salt = await bcrypt.genSalt(10);
        const pass = await bcrypt.hash('12345', salt);

        const userRes = await db.query(
            "INSERT INTO users (name, email, password, role) VALUES ('Dr. Strange', 'doc@test.com', $1, 'doctor') RETURNING id",
            [pass]
        );

        // Add to Doctors table
        await db.query(
            "INSERT INTO doctors (user_id, specialization) VALUES ($1, 'Surgeon')",
            [userRes.rows[0].id]
        );

        console.log("✅ Doctor 'Dr. Strange' added!");
        process.exit();
    } catch (err) {
        console.error(err);
    }
}
seed();