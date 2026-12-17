const express = require("express");
const router = express.Router();
const ChamadoTecnicoController = require("../controllers/ChamadoTecnicoController");
const { autenticar, autorizar } = require("../middlewares/SegurancaMiddleware");

const somenteTecnico = autorizar("tecnico");

router.get("/api/tecnico/chamados", autenticar, somenteTecnico, ChamadoTecnicoController.listarFila);
router.get("/api/tecnico/chamados/meus", autenticar, somenteTecnico, ChamadoTecnicoController.listarMeus);
router.get("/api/tecnico/chamados/:id", autenticar, somenteTecnico, ChamadoTecnicoController.buscarDetalhes);

module.exports = router;