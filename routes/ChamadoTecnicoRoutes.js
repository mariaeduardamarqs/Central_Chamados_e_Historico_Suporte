const express = require("express");
const router = express.Router();
const ChamadoTecnicoController = require("../controllers/ChamadoTecnicoController");

router.get("/api/tecnico/chamados" , ChamadoTecnicoController.listarFila);
router.get("/api/tecnico/chamados/meus" , ChamadoTecnicoController.listarMeus); 
router.get ( "/api/tecnico/chamados/:id" , ChamadoTecnicoController.buscarDetalhes);

module.exports = router;