const jwt = require("jsonwebtoken");

const secret = () => process.env.JWT_SECRET;

function signAccessToken(user) {
    return jwt.sign({ sub: user.id_pengguna, role: user.role, type: "access" }, secret(), {
        expiresIn: process.env.JWT_EXPIRES_IN || "15m"
    });
}

function signRefreshToken(user) {
    return jwt.sign({ sub: user.id_pengguna, type: "refresh" }, secret(), { expiresIn: "7d" });
}

function verifyAccessToken(token) {
    const payload = jwt.verify(token, secret());
    if (payload.type !== "access") throw new Error("Jenis token salah");
    return payload;
}

function verifyRefreshToken(token) {
    const payload = jwt.verify(token, secret());
    if (payload.type !== "refresh") throw new Error("Jenis token salah");
    return payload;
}

module.exports = { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken };
