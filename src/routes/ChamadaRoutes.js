const express = require('express');
const router = express.Router();
const ChamadaController = require ("..controllers/ChamadaController");
const { autenticar, permitirPerfis } = require ("..middlewares/SegurancaMiddlewares");

router.post("/chamados", autenticar, permitirPerfis('cliente'), ChamadaController.abrir);

module.exports = router;