const bcrypt = require("bcryptjs");
const { Op } = require("sequelize");
const db = require("../models");

const Pengguna = db.Pengguna;
const KantongDarah = db.KantongDarah;

async function getAll(req, res) {
    try {
        const { q } = req.query;
        const where = {};

        if (q) {
            where[Op.or] = [
                { nama: { [Op.iLike]: `%${q}%` } },
                { username: { [Op.iLike]: `%${q}%` } }
            ];
        }

        const users = await Pengguna.findAll({
            where,
            attributes: [["id_pengguna", "id"], "nama", "username", "role"],
            order: [["nama", "ASC"]]
        });

        return res.status(200).json({ data: users });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({
            message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
        });
    }
}

async function getById(req, res) {
    try {
        const { id } = req.params;
        const user = await Pengguna.findByPk(id, {
            attributes: [["id_pengguna", "id"], "nama", "username", "role"]
        });
        if (!user) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        return res.status(200).json({ data: user });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({
            message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
        });
    }
}

async function create(req, res) {
    try {
        const { nama, username, password, role } = req.body;

        const sudahAda = await Pengguna.findOne({ where: { username } });
        if (sudahAda) {
            return res.status(422).json({
                message: "Periksa kembali data yang diisi.",
                errors: { username: "Akun sudah digunakan. Gunakan akun lain." }
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await Pengguna.create({ nama, username, password_hash: hashedPassword, role });
        return res.status(201).json({
            message: "Data berhasil disimpan.",
            data: {
                id: user.id_pengguna,
                nama: user.nama,
                username: user.username,
                role: user.role
            }
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({
            message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
        });
    }
}

async function update(req, res) {
    try {
        const { id } = req.params;
        const { nama, username, password, role } = req.body;

        const user = await Pengguna.findByPk(id);
        if (!user) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        const sudahAda = await Pengguna.findOne({
            where: { username, id_pengguna: { [Op.ne]: user.id_pengguna } }
        });
        if (sudahAda) {
            return res.status(422).json({
                message: "Periksa kembali data yang diisi.",
                errors: { username: "Akun sudah digunakan. Gunakan akun lain." }
            });
        }

        if (user.role === "Admin" && role !== "Admin") {
            const jumlahAdmin = await Pengguna.count({ where: { role: "Admin" } });
            if (jumlahAdmin <= 1) {
                return res.status(409).json({
                    message: "Sistem harus memiliki sedikitnya satu akun Admin."
                });
            }
        }

        const data = { nama, username, role };
        if (password) {
            data.password_hash = await bcrypt.hash(password, 10);
        }

        await user.update(data);
        return res.status(200).json({
            message: "Data berhasil diubah.",
            data: {
                id: user.id_pengguna,
                nama: user.nama,
                username: user.username,
                role: user.role
            }
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({
            message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
        });
    }
}

async function remove(req, res) {
    try {
        const { id } = req.params;
        const user = await Pengguna.findByPk(id);
        if (!user) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        if (user.id_pengguna === req.user.id) {
            return res.status(409).json({
                message: "Akun yang sedang digunakan tidak dapat dihapus."
            });
        }

        const dipakai = await KantongDarah.count({ where: { id_pengguna: user.id_pengguna } });
        if (dipakai > 0) {
            return res.status(409).json({
                message: "Data tidak dapat dihapus karena masih digunakan oleh data kantong darah."
            });
        }

        await user.destroy();
        return res.status(200).json({
            message: "Data berhasil dihapus."
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({
            message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
        });
    }
}

module.exports = { getAll, getById, create, update, remove };
