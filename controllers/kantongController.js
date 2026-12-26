const { Op } = require("sequelize");
const db = require("../models");
const { today } = require("../utils/helpers");

const KantongDarah = db.KantongDarah;
const GolonganDarah = db.GolonganDarah;
const LokasiPenyimpanan = db.LokasiPenyimpanan;
const SumberDarah = db.SumberDarah;
const Pengguna = db.Pengguna;

const include = [
    { model: GolonganDarah, as: "golongan", attributes: ["nama_golongan"] },
    { model: LokasiPenyimpanan, as: "lokasi", attributes: ["nama_lokasi"] },
    { model: SumberDarah, as: "sumber", attributes: ["nama_sumber"] },
    { model: Pengguna, as: "pencatat", attributes: ["nama"] }
];

const formatKantong = (kantong) => ({
    id_kantong: kantong.id_kantong,
    kode_kantong: kantong.kode_kantong,
    id_golongan: kantong.id_golongan,
    nama_golongan: kantong.golongan.nama_golongan,
    id_lokasi: kantong.id_lokasi,
    nama_lokasi: kantong.lokasi.nama_lokasi,
    id_sumber: kantong.id_sumber,
    nama_sumber: kantong.sumber.nama_sumber,
    id_pengguna: kantong.id_pengguna,
    nama_pencatat: kantong.pencatat.nama,
    tanggal_kedaluwarsa: kantong.tanggal_kedaluwarsa,
    // Status otomatis Kedaluwarsa jika tanggalnya sudah lewat
    status: kantong.tanggal_kedaluwarsa < today() ? "Kedaluwarsa" : kantong.status,
    foto_label: kantong.foto_label
});

async function cekIsian(body, idSekarang = 0) {
    const errors = {};

    const sudahAda = await KantongDarah.findOne({
        where: { kode_kantong: body.kode_kantong, id_kantong: { [Op.ne]: idSekarang } }
    });
    const golongan = await GolonganDarah.findByPk(body.id_golongan);
    const lokasi = await LokasiPenyimpanan.findByPk(body.id_lokasi);
    const sumber = await SumberDarah.findByPk(body.id_sumber);

    if (sudahAda) errors.kode_kantong = "Kode kantong sudah terdaftar.";
    if (!golongan) errors.id_golongan = "Golongan darah tidak valid.";
    if (!lokasi) errors.id_lokasi = "Lokasi penyimpanan tidak valid.";
    if (!sumber) errors.id_sumber = "Sumber darah tidak valid.";
    return errors;
}

async function getAll(req, res) {
    try {
        const { q, id_golongan, id_lokasi } = req.query;
        const where = {};
        if (q) {
            where.kode_kantong = { [Op.iLike]: `%${q}%` };
        }

        if (id_golongan) {
            where.id_golongan = parseInt(id_golongan, 10) || 0;
        }

        if (id_lokasi) {
            where.id_lokasi = parseInt(id_lokasi, 10) || 0;
        }

        const kantong = await KantongDarah.findAll({
            where,
            include,
            order: [
                ["tanggal_kedaluwarsa", "ASC"],
                ["kode_kantong", "ASC"]
            ]
        });
        return res.status(200).json({ data: kantong.map(formatKantong) });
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
        const kantong = await KantongDarah.findByPk(id, { include });
        if (!kantong) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        return res.status(200).json({ data: formatKantong(kantong) });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({
            message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
        });
    }
}

async function create(req, res) {
    try {
        const {
            kode_kantong,
            id_golongan,
            id_lokasi,
            id_sumber,
            tanggal_kedaluwarsa,
            status,
            foto_label
        } = req.body;

        const errors = await cekIsian(req.body);
        if (Object.keys(errors).length > 0) {
            return res.status(422).json({
                message: "Periksa kembali data yang diisi.",
                errors
            });
        }

        const kantong = await KantongDarah.create({
            kode_kantong,
            id_golongan,
            id_lokasi,
            id_sumber,
            tanggal_kedaluwarsa,
            status,
            foto_label: foto_label || null,
            id_pengguna: req.user.id
        });

        const result = await KantongDarah.findByPk(kantong.id_kantong, { include });
        return res.status(201).json({
            message: "Data berhasil disimpan.",
            data: formatKantong(result)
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
        const {
            kode_kantong,
            id_golongan,
            id_lokasi,
            id_sumber,
            tanggal_kedaluwarsa,
            status,
            foto_label
        } = req.body;

        const kantong = await KantongDarah.findByPk(id);
        if (!kantong) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        const errors = await cekIsian(req.body, kantong.id_kantong);
        if (Object.keys(errors).length > 0) {
            return res.status(422).json({
                message: "Periksa kembali data yang diisi.",
                errors
            });
        }

        await kantong.update({
            kode_kantong,
            id_golongan,
            id_lokasi,
            id_sumber,
            tanggal_kedaluwarsa,
            status,
            foto_label: foto_label || null
        });

        const result = await KantongDarah.findByPk(kantong.id_kantong, { include });
        return res.status(200).json({
            message: "Data berhasil diubah.",
            data: formatKantong(result)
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
        const kantong = await KantongDarah.findByPk(id);
        if (!kantong) {
            return res.status(404).json({
                message: "Data tidak ditemukan."
            });
        }

        await kantong.destroy();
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
