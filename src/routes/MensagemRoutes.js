const express = require('express');
const MensagemController = require ('../controllers/MensagemController');

const router = express.Router();

router.get("/chamadas/:id/mensagens", MensagemController.listarPorChamado);
router.post("/chamadas/:id/mensagens", MensagemController.registrarMensagemPublica);
router.post("/chamadas/:id/procedimentos", MensagemController.registrarProcedimentoInterno)

module.exports = router 