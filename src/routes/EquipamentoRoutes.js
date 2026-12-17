const express = require("express");
const EquipamentoController = require("../controllers/EquipamentoController");
const { autenticar, autorizar } = require("../middlewares/SegurancaMiddleware");
const router = express.Router();

router.get("/cliente/equipamentos", autenticar, autorizar("cliente"), EquipamentoController.listar);
router.get("/cliente/equipamentos", autenticar, autorizar("cliente"), EquipamentoController.buscarPorId);
router.post('/', autenticar, apenasTecnico, EquipamentoController.cadastrar);
router.put('/:id', autenticar, apenasTecnico, EquipamentoController.atualizar);
router.patch('/:id/desativar', autenticar, apenasTecnico, EquipamentoController.desativar);

router.get('/patrimonio/:cd_patrimonio/historico', autenticar, autorizar("tecnico"), EquipamentoController.buscarHistorico);

module.exports = router;