const { validationResult } = require("express-validator");

const validate = (rules, message = "Periksa kembali data yang diisi.") => [
    ...rules,
    (req, res, next) => {
        const hasil = validationResult(req);
        if (hasil.isEmpty()) return next();

        const errors = {};
        hasil.array().forEach((e) => {
            if (!errors[e.path]) errors[e.path] = e.msg;
        });
        return res.status(422).json({
            message,
            errors
        });
    }
];

module.exports = validate;
