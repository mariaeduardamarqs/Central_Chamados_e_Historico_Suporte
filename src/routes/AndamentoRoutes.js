const express = require("express");
const AndamentoController = require("../controllers/AndamentoController");

const router = express.Router();

router.post("/chamadas/:id/pedidoInfo", AndamentoController.pedirInformacao);
router.post("/chamadas/:id/respostaInfo", AndamentoController.responderInformacao);

module.exports = router;