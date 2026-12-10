const express = require("express");
const router = express.Router();
const EquipamentoController = require("../controllers/EquipamentoController");
const { autenticar, autorizar } = require("../middlewares/SegurancaMiddleware");

router.get("/cliente/equipamentos", autenticar, autorizar("cliente"), EquipamentoController.listar);
router.get("/cliente/equipamentos", autenticar, autorizar("cliente"), EquipamentoController.buscarPorId);


module.exports = router;