const express = require("express");
const EquipamentoController = require("../controllers/EquipamentoController");
const { autenticar, autorizar } = require("../middlewares/SegurancaMiddleware");
const router = express.Router();

router.get("/cliente/equipamentos", autenticar, autorizar("cliente"), EquipamentoController.listar);
router.post("/equipamentos", autenticar, autorizar("tecnico"), EquipamentoController.cadastrar);
router.put("/equipamentos/:id", autenticar, autorizar("tecnico"), EquipamentoController.atualizar);
router.patch("/equipamentos/:id/desativar", autenticar, autorizar("tecnico"), EquipamentoController.desativar);
router.get("/equipamentos/patrimonio/:cd_patrimonio/historico", autenticar, autorizar("tecnico"), EquipamentoController.buscarHistorico);

module.exports = router;