const notFound = (req, res) => {
    return res.status(404).json({
        message: "Endpoint tidak ditemukan."
    });
};

const errorHandler = (err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "Format data yang dikirim tidak valid."
        });
    }
    console.error(err.message);
    return res.status(500).json({
        message: "Terjadi gangguan pada server. Silakan coba beberapa saat lagi."
    });
};

module.exports = { notFound, errorHandler };
