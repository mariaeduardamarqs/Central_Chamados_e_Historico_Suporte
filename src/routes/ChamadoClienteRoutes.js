const router = require("express").Router();
const { autenticar, autorizar } = require("../middlewares/SegurancaMiddleware");
const ChamadaClienteController = require("../controllers/ChamadaClienteController");

// Só cliente logado acessa
router.get("/meus-chamados", autenticar, autorizar("cliente"), ChamadaClienteController.listar);
router.get("/meus-chamados/:id", autenticar, autorizar("cliente"), ChamadaClienteController.detalhar);

module.exports = router;