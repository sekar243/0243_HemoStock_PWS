// Tanggal hari ini, format YYYY-MM-DD
function today() {
    return new Date().toLocaleDateString("en-CA", {
        timeZone: process.env.APP_TIMEZONE || "Asia/Jakarta"
    });
}

// Menambah jumlah hari pada tanggal
function addDays(isoDate, n) {
    const [y, m, d] = isoDate.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

// Memastikan tanggal benar-benar ada, misalnya 2027-02-30 ditolak
function isValidDate(text) {
    if (typeof text !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
    const [y, m, d] = text.split("-").map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

module.exports = {
    today,
    addDays,
    isValidDate
};
