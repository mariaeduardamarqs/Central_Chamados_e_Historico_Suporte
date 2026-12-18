const express = require("express");
const router = express.Router();
const ChamadoTecnicoController = require("../controllers/ChamadoTecnicoController");
const { autenticar, autorizar } = require("../middlewares/SegurancaMiddleware");

const somenteTecnico = autorizar("tecnico");

router.get("/tecnico/chamados", autenticar, somenteTecnico, ChamadoTecnicoController.listarFila);
router.get("/tecnico/chamados/meus", autenticar, somenteTecnico, ChamadoTecnicoController.listarMeus);
router.get("/tecnico/chamados/:id", autenticar, somenteTecnico, ChamadoTecnicoController.buscarDetalhes);
module.exports = router;