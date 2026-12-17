const express = require('express');
const EventoController = require('../controllers/EventoController');

const router = express.Router();

router.get("/chamados/:id/historico", EventoController.listar);

module.exports = router