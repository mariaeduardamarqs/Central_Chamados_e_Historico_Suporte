const express = require("express");
const AndamentoController = require("../controllers/AndamentoController");

const router = express.Router();

router.post("/chamadas/:id/pedido-informacao", AndamentoController.pedirInformacao);
router.post("/chamadas/:id/resposta-informacao", AndamentoController.responderInformacao);

module.exports = router;