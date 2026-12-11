const express = require('express');
const router = express.Router();
const equipamentoController = require('../controllers/equipamentoController');
const { autenticar } = require('../middlewares/auth'); 

function apenasTecnico(req, res, next) {
  if (req.usuario.perfil !== 'tecnico') {
    return res.status(403).json({ erro: 'Acesso permitido apenas para técnicos.' });
  }
  next();
}

router.post('/', autenticar, apenasTecnico, equipamentoController.cadastrar);
router.put('/:id', autenticar, apenasTecnico, equipamentoController.atualizar);
router.patch('/:id/desativar', autenticar, apenasTecnico, equipamentoController.desativar);

module.exports = router;