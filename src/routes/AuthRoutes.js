// ana que fez, qualquer duvida chama!!

const express = require("express");
const AuthController = require("../controllers/ChamadaController");
const { autenticar } = require("../middlewares/SegurancaMiddleware");

const router = express.Router();

router.post("/auth/login", AuthController.login);
router.get("/auth/perfil", autenticar, AuthController.perfil);

module.exports = router;
