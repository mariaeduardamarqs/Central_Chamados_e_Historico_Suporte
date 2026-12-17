const express = require('express');
const router = express.Router();
const EquipamentoController = require('../controllers/EquipamentoController');
const { autenticar, autorizar } = require('../middlewares/SegurancaMiddleware'); 

function apenasTecnico(req, res, next) {
  if (req.usuario.perfil !== 'tecnico') {
    return res.status(403).json({ erro: 'Acesso permitido apenas para técnicos.' });
  }
  next();
}

router.get("/cliente/equipamentos", autenticar, autorizar("cliente"), EquipamentoController.listar);
router.get("/cliente/equipamentos", autenticar, autorizar("cliente"), EquipamentoController.buscarPorId);
router.post('/', autenticar, apenasTecnico, EquipamentoController.cadastrar);
router.put('/:id', autenticar, apenasTecnico, EquipamentoController.atualizar);
router.patch('/:id/desativar', autenticar, apenasTecnico, EquipamentoController.desativar);

router.get('/patrimonio/:cd_patrimonio/historico', autenticar, autorizar("tecnico"), EquipamentoController.buscarHistoricoPorPatrimonio);

module.exports = router;