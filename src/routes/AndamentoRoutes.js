const express = require("express");
const AndamentoController = require("../controllers/AndamentoController");
const { autenticar, autorizar } = require("../middlewares/SegurancaMiddleware");

const router = express.Router();

router.post(
  "/chamadas/:id/pedidoInfo",
  autenticar,
  autorizar("tecnico"),
  AndamentoController.pedirInformacao,
);
router.post(
  "/chamadas/:id/respostaInfo",
  autenticar,
  autorizar("cliente"),
  AndamentoController.responderInformacao,
);

module.exports = router;
