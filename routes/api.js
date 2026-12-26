const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const dashboardController = require("../controllers/dashboardController");
const kantongController = require("../controllers/kantongController");
const golonganController = require("../controllers/golonganController");
const lokasiController = require("../controllers/lokasiController");
const sumberController = require("../controllers/sumberController");
const penggunaController = require("../controllers/penggunaController");

const { authMiddleware, adminOnly } = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");
const authValidation = require("../validations/authValidation");
const dataPendukungValidation = require("../validations/dataPendukungValidation");
const kantongValidation = require("../validations/kantongValidation");
const penggunaValidation = require("../validations/penggunaValidation");

router.param("id", (req, res, next, id) => {
    if (!/^[1-9]\d{0,8}$/.test(id)) {
        return res.status(404).json({
            message: "Data tidak ditemukan."
        });
    }
    return next();
});

// Endpoint khusus Admin
const admin = [authMiddleware, adminOnly];

// Auth
router.post("/auth/register", validate(authValidation.register), authController.register);
router.post(
    "/auth/login",
    validate(authValidation.login, "Akun dan kata sandi wajib diisi."),
    authController.login
);
router.post("/auth/refresh", authController.refresh);
router.get("/auth/me", authMiddleware, authController.me);

// Dashboard
router.get("/dashboard", authMiddleware, dashboardController.getSummary);

// Kantong darah
router.get("/kantong", authMiddleware, kantongController.getAll);
router.get("/kantong/:id", authMiddleware, kantongController.getById);
router.post(
    "/kantong",
    authMiddleware,
    validate(kantongValidation.kantong),
    kantongController.create
);
router.put(
    "/kantong/:id",
    authMiddleware,
    validate(kantongValidation.kantong),
    kantongController.update
);
router.delete("/kantong/:id", admin, kantongController.remove);

// Golongan darah
router.get("/golongan", authMiddleware, golonganController.getAll);
router.get("/golongan/:id", authMiddleware, golonganController.getById);
router.post(
    "/golongan",
    admin,
    validate(dataPendukungValidation.golongan),
    golonganController.create
);
router.put(
    "/golongan/:id",
    admin,
    validate(dataPendukungValidation.golongan),
    golonganController.update
);
router.delete("/golongan/:id", admin, golonganController.remove);

// Lokasi penyimpanan
router.get("/lokasi", authMiddleware, lokasiController.getAll);
router.get("/lokasi/:id", authMiddleware, lokasiController.getById);
router.post("/lokasi", admin, validate(dataPendukungValidation.lokasi), lokasiController.create);
router.put("/lokasi/:id", admin, validate(dataPendukungValidation.lokasi), lokasiController.update);
router.delete("/lokasi/:id", admin, lokasiController.remove);

// Sumber darah
router.get("/sumber", authMiddleware, sumberController.getAll);
router.get("/sumber/:id", authMiddleware, sumberController.getById);
router.post("/sumber", admin, validate(dataPendukungValidation.sumber), sumberController.create);
router.put("/sumber/:id", admin, validate(dataPendukungValidation.sumber), sumberController.update);
router.delete("/sumber/:id", admin, sumberController.remove);

// Pengguna (khusus Admin)
router.get("/pengguna", admin, penggunaController.getAll);
router.get("/pengguna/:id", admin, penggunaController.getById);
router.post("/pengguna", admin, validate(penggunaValidation.create), penggunaController.create);
router.put("/pengguna/:id", admin, validate(penggunaValidation.update), penggunaController.update);
router.delete("/pengguna/:id", admin, penggunaController.remove);

module.exports = router;
