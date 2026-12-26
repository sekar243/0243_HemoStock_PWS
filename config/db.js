const bcrypt = require("bcryptjs");
const db = require("../models");

async function createAdmin() {
    const jumlahAdmin = await db.Pengguna.count({ where: { role: "Admin" } });

    if (jumlahAdmin > 0 || !process.env.ADMIN_PASSWORD) {
        return;
    }

    await db.Pengguna.create({
        nama: "Administrator",
        username: process.env.ADMIN_USERNAME,
        password_hash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
        role: "Admin"
    });
    console.log("Admin pertama dibuat");
}

async function connectDatabase() {
    try {
        await db.sequelize.authenticate();
        console.log("Database connected successfully");

        await db.sequelize.sync();
        console.log("Database synchronized");

        await createAdmin();
    } catch (err) {
        console.error("Database connection failed:", err.message);
        throw err;
    }
}

module.exports = connectDatabase;
