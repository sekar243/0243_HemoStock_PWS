const { Op } = require("sequelize");
const db = require("../models");

const GolonganDarah = db.GolonganDarah;
const KantongDarah = db.KantongDarah;

async function getAll(req, res) {
    try {
        const { q } = req.query;
        const where = {};

        if (q) {
            where.nama_golongan = { [Op.iLike]: `%${q}%` };
        }

        const golongan = await GolonganDarah.findAll({
            where,
            attributes: [
                ["id_golongan", "id"],
                ["nama_golongan", "nama"]
            ],
            order: [["nama_golongan", "ASC"]]
        });

        return res.status(200).json({ data: golongan });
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

        const golongan = await GolonganDarah.findByPk(id, {
            attributes: [
                ["id_golongan", "id"],
                ["nama_golongan", "nama"]
            ]
        });

        if (!golongan) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        return res.status(200).json({ data: golongan });
    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
        });
    }
}

async function create(req, res) {
    try {
        const { nama } = req.body;

        const existingGolongan = await GolonganDarah.findOne({
            where: { nama_golongan: nama }
        });

        if (existingGolongan) {
            return res.status(422).json({
                message: "Periksa kembali data yang diisi.",
                errors: { nama: "Nama golongan sudah terdaftar." }
            });
        }

        const golongan = await GolonganDarah.create({
            nama_golongan: nama
        });

        return res.status(201).json({
            message: "Data berhasil disimpan.",
            data: {
                id: golongan.id_golongan,
                nama: golongan.nama_golongan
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
        const { nama } = req.body;

        const golongan = await GolonganDarah.findByPk(id);

        if (!golongan) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        const existingGolongan = await GolonganDarah.findOne({
            where: {
                nama_golongan: nama,
                id_golongan: { [Op.ne]: id }
            }
        });

        if (existingGolongan) {
            return res.status(422).json({
                message: "Periksa kembali data yang diisi.",
                errors: { nama: "Nama golongan sudah terdaftar." }
            });
        }

        await golongan.update({
            nama_golongan: nama
        });

        return res.status(200).json({
            message: "Data berhasil diubah.",
            data: {
                id: golongan.id_golongan,
                nama: golongan.nama_golongan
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

        const golongan = await GolonganDarah.findByPk(id);

        if (!golongan) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        const jumlahKantong = await KantongDarah.count({
            where: { id_golongan: id }
        });

        if (jumlahKantong > 0) {
            return res.status(409).json({
                message: "Data tidak dapat dihapus karena masih digunakan oleh data kantong darah."
            });
        }

        await golongan.destroy();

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

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove
};
