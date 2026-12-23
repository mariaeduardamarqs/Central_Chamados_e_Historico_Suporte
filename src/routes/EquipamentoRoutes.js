const express = require("express");
const router = express.Router();
const EquipamentoController = require("../controllers/EquipamentoController");
const { autenticar, autorizar } = require("../middlewares/SegurancaMiddleware");

router.get("/cliente/equipamentos", autenticar, autorizar("cliente"), EquipamentoController.listar);
router.get("/cliente/equipamentos", autenticar, autorizar("cliente"), EquipamentoController.buscarPorId);
router.post("/", autenticar, autorizar("tecnico"), EquipamentoController.cadastrar);
router.put('/:id', autenticar, autorizar("tecnico"), EquipamentoController.atualizar);
router.patch('/:id/desativar', autenticar, autorizar("tecnico"), EquipamentoController.desativar);

router.get('/patrimonio/:cd_patrimonio/historico', autenticar, autorizar("tecnico"), EquipamentoController.buscarHistorico);

module.exports = router;