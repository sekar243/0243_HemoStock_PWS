const { Op } = require("sequelize");
const db = require("../models");

const LokasiPenyimpanan = db.LokasiPenyimpanan;
const KantongDarah = db.KantongDarah;

async function getAll(req, res) {
    try {
        const { q } = req.query;
        const where = {};

        if (q) {
            where.nama_lokasi = { [Op.iLike]: `%${q}%` };
        }

        const lokasi = await LokasiPenyimpanan.findAll({
            where,
            attributes: [["id_lokasi", "id"], ["nama_lokasi", "nama"], "keterangan"],
            order: [["nama_lokasi", "ASC"]]
        });

        return res.status(200).json({ data: lokasi });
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

        const lokasi = await LokasiPenyimpanan.findByPk(id, {
            attributes: [["id_lokasi", "id"], ["nama_lokasi", "nama"], "keterangan"]
        });

        if (!lokasi) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        return res.status(200).json({ data: lokasi });
    } catch (error) {
        console.error(error.message);

        return res.status(500).json({
            message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
        });
    }
}

async function create(req, res) {
    try {
        const { nama, keterangan } = req.body;

        const existingLokasi = await LokasiPenyimpanan.findOne({
            where: { nama_lokasi: nama }
        });

        if (existingLokasi) {
            return res.status(422).json({
                message: "Periksa kembali data yang diisi.",
                errors: { nama: "Nama lokasi sudah terdaftar." }
            });
        }

        const lokasi = await LokasiPenyimpanan.create({
            nama_lokasi: nama,
            keterangan: keterangan || null
        });

        return res.status(201).json({
            message: "Data berhasil disimpan.",
            data: {
                id: lokasi.id_lokasi,
                nama: lokasi.nama_lokasi,
                keterangan: lokasi.keterangan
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
        const { nama, keterangan } = req.body;

        const lokasi = await LokasiPenyimpanan.findByPk(id);

        if (!lokasi) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        const existingLokasi = await LokasiPenyimpanan.findOne({
            where: {
                nama_lokasi: nama,
                id_lokasi: { [Op.ne]: id }
            }
        });

        if (existingLokasi) {
            return res.status(422).json({
                message: "Periksa kembali data yang diisi.",
                errors: { nama: "Nama lokasi sudah terdaftar." }
            });
        }

        await lokasi.update({
            nama_lokasi: nama,
            keterangan: keterangan || null
        });

        return res.status(200).json({
            message: "Data berhasil diubah.",
            data: {
                id: lokasi.id_lokasi,
                nama: lokasi.nama_lokasi,
                keterangan: lokasi.keterangan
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

        const lokasi = await LokasiPenyimpanan.findByPk(id);

        if (!lokasi) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        const jumlahKantong = await KantongDarah.count({
            where: { id_lokasi: id }
        });

        if (jumlahKantong > 0) {
            return res.status(409).json({
                message: "Data tidak dapat dihapus karena masih digunakan oleh data kantong darah."
            });
        }

        await lokasi.destroy();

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
