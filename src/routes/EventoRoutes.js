const express = require('express');
const EventoController = require('../controllers/EventoController');
const { autenticar, autorizar } = require('../middlewares/SegurancaMiddleware');

const router = express.Router();

router.get(
    "/chamados/:id/historico",
    autenticar,
    autorizar("cliente", "tecnico"),
    EventoController.listar
);

module.exports = router