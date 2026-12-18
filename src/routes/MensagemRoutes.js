const express = require("express");
const MensagemController =
require("../controllers/MensagemController");
const {
autenticar,
autorizar
} = require("../middlewares/SegurancaMiddleware");
const router = express.Router();
router.get(
"/chamadas/:id/mensagens",
autenticar,
autorizar("cliente", "tecnico"),
MensagemController.listarPorChamado
);
router.post(
"/chamadas/:id/mensagens",
autenticar,
autorizar("cliente"),
MensagemController.registrarMensagemPublica
);
router.post(
"/chamadas/:id/procedimentos",
autenticar,
autorizar("tecnico"),
MensagemController.registrarProcedimentoInterno
);
module.exports = router;
