const jwt = require("jsonwebtoken");
const db = require("../models");

const Pengguna = db.Pengguna;

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({
                message: "Sesi Anda telah berakhir. Silakan login kembali."
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "Sesi Anda telah berakhir. Silakan login kembali."
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = decoded.type === "access" && (await Pengguna.findByPk(decoded.sub));

        if (!user) {
            return res.status(401).json({
                message: "Sesi Anda telah berakhir. Silakan login kembali."
            });
        }

        req.user = {
            id: user.id_pengguna,
            nama: user.nama,
            username: user.username,
            role: user.role
        };

        next();
    } catch (error) {
        return res.status(401).json({
            message: "Sesi Anda telah berakhir. Silakan login kembali."
        });
    }
};

const adminOnly = (req, res, next) => {
    if (req.user.role !== "Admin") {
        return res.status(403).json({
            message: "Anda tidak memiliki izin untuk mengakses fitur ini."
        });
    }

    next();
};

module.exports = { authMiddleware, adminOnly };
