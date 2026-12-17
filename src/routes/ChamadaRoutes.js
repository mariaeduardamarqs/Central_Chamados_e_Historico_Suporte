const express = require('express');
const router = express.Router();
const ChamadaController = require ("../controllers/ChamadaController");
const { autenticar, autorizar } = require ("../middlewares/SegurancaMiddlewares");

router.post("/chamados", autenticar, autorizar('cliente'), ChamadaController.abrir);

module.exports = router;