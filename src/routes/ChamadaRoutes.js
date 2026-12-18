const express = require('express');
const router = express.Router();
const ChamadaController = require ("../controllers/ChamadaController");
const { autenticar, autorizar } = require ("../middlewares/SegurancaMiddleware");

router.post("/chamados", autenticar, autorizar('cliente'), ChamadaController.abrir);

module.exports = router;