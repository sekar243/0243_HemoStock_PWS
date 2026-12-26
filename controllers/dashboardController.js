const { Op } = require("sequelize");
const db = require("../models");
const { today, addDays } = require("../utils/helpers");

const KantongDarah = db.KantongDarah;
const GolonganDarah = db.GolonganDarah;

async function getSummary(req, res) {
    try {
        const hariIni = today();
        const batasHari = Number(process.env.NEAR_EXPIRY_DAYS) || 7;
        const batas = addDays(hariIni, batasHari);

        const total = await KantongDarah.count();
        const mendekati = await KantongDarah.count({
            where: { tanggal_kedaluwarsa: { [Op.between]: [hariIni, batas] } }
        });
        const melewati = await KantongDarah.count({
            where: { tanggal_kedaluwarsa: { [Op.lt]: hariIni } }
        });

        const golongan = await GolonganDarah.findAll({ order: [["nama_golongan", "ASC"]] });
        const hitungan = await KantongDarah.count({
            attributes: ["id_golongan"],
            group: ["id_golongan"]
        });
        const per_golongan = golongan.map((g) => {
            const cocok = hitungan.find((h) => h.id_golongan === g.id_golongan);
            return { nama_golongan: g.nama_golongan, jumlah: cocok ? Number(cocok.count) : 0 };
        });

        return res
            .status(200)
            .json({ data: { total, mendekati, melewati, batas_hari: batasHari, per_golongan } });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({
            message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
        });
    }
}

module.exports = { getSummary };
