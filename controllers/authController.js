const bcrypt = require("bcryptjs");
const db = require("../models");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../utils/tokens");

const Pengguna = db.Pengguna;

async function register(req, res) {
    try {
        const { nama, username, password } = req.body;

        const sudahAda = await Pengguna.findOne({ where: { username } });
        if (sudahAda) {
            return res.status(422).json({
                message: "Periksa kembali data yang diisi.",
                errors: { username: "Akun sudah digunakan. Gunakan akun lain." }
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await Pengguna.create({ nama, username, password_hash: hashedPassword, role: "Petugas" });
        return res.status(201).json({
            message: "Registrasi berhasil. Silakan login."
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({
            message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
        });
    }
}

async function login(req, res) {
    try {
        const { username, password } = req.body;

        const user = await Pengguna.findOne({ where: { username } });
        if (!user) {
            return res.status(401).json({
                message: "Akun atau kata sandi salah."
            });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({
                message: "Akun atau kata sandi salah."
            });
        }

        return res.status(200).json({
            message: "Login berhasil.",
            data: {
                access_token: signAccessToken(user),
                refresh_token: signRefreshToken(user),
                user: {
                    id: user.id_pengguna,
                    nama: user.nama,
                    username: user.username,
                    role: user.role
                }
            }
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({
            message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
        });
    }
}

async function refresh(req, res) {
    let decoded;
    try {
        decoded = verifyRefreshToken(req.body.refresh_token);
    } catch (error) {
        return res.status(401).json({
            message: "Sesi Anda telah berakhir. Silakan login kembali."
        });
    }

    try {
        const user = await Pengguna.findByPk(decoded.sub);
        if (!user) {
            return res.status(401).json({
                message: "Sesi Anda telah berakhir. Silakan login kembali."
            });
        }

        return res.status(200).json({
            message: "Token diperbarui.",
            data: { access_token: signAccessToken(user) }
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({
            message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
        });
    }
}

function me(req, res) {
    return res.status(200).json({ data: req.user });
}

module.exports = { register, login, refresh, me };
