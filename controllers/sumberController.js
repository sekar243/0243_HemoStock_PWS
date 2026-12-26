const { Op } = require("sequelize");
const db = require("../models");

const SumberDarah = db.SumberDarah;
const KantongDarah = db.KantongDarah;

async function getAll(req, res) {
    try {
        const { q } = req.query;
        const where = {};

        if (q) {
            where.nama_sumber = { [Op.iLike]: `%${q}%` };
        }

        const sumber = await SumberDarah.findAll({
            where,
            attributes: [["id_sumber", "id"], ["nama_sumber", "nama"], "alamat", "kontak"],
            order: [["nama_sumber", "ASC"]]
        });

        return res.status(200).json({ data: sumber });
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

        const sumber = await SumberDarah.findByPk(id, {
            attributes: [["id_sumber", "id"], ["nama_sumber", "nama"], "alamat", "kontak"]
        });

        if (!sumber) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        return res.status(200).json({ data: sumber });
    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
        });
    }
}

async function create(req, res) {
    try {
        const { nama, alamat, kontak } = req.body;

        const existingSumber = await SumberDarah.findOne({
            where: { nama_sumber: nama }
        });

        if (existingSumber) {
            return res.status(422).json({
                message: "Periksa kembali data yang diisi.",
                errors: { nama: "Nama sumber sudah terdaftar." }
            });
        }

        const sumber = await SumberDarah.create({
            nama_sumber: nama,
            alamat,
            kontak
        });

        return res.status(201).json({
            message: "Data berhasil disimpan.",
            data: {
                id: sumber.id_sumber,
                nama: sumber.nama_sumber,
                alamat: sumber.alamat,
                kontak: sumber.kontak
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
        const { nama, alamat, kontak } = req.body;

        const sumber = await SumberDarah.findByPk(id);

        if (!sumber) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        const existingSumber = await SumberDarah.findOne({
            where: {
                nama_sumber: nama,
                id_sumber: { [Op.ne]: id }
            }
        });

        if (existingSumber) {
            return res.status(422).json({
                message: "Periksa kembali data yang diisi.",
                errors: { nama: "Nama sumber sudah terdaftar." }
            });
        }

        await sumber.update({
            nama_sumber: nama,
            alamat,
            kontak
        });

        return res.status(200).json({
            message: "Data berhasil diubah.",
            data: {
                id: sumber.id_sumber,
                nama: sumber.nama_sumber,
                alamat: sumber.alamat,
                kontak: sumber.kontak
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

        const sumber = await SumberDarah.findByPk(id);

        if (!sumber) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        const jumlahKantong = await KantongDarah.count({
            where: { id_sumber: id }
        });

        if (jumlahKantong > 0) {
            return res.status(409).json({
                message: "Data tidak dapat dihapus karena masih digunakan oleh data kantong darah."
            });
        }

        await sumber.destroy();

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
