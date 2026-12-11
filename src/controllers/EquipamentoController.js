const EquipamentoView = require("../views/EquipamentoView");
const EquipamentoModel = require("../models/EquipamentoModel");
const OBRIGATORIOS = ['patrimonio', 'tipo', 'descricao', 'localizacao'];
const OPCIONAIS = ['fabricante', 'modelo', 'numero_serie'];
const EDITAVEIS = ['tipo', 'descricao', 'localizacao', 'fabricante', 'modelo', 'numero_serie'];

const TAMANHOS = { patrimonio: 50, tipo: 50, descricao: 255, localizacao: 100, fabricante: 100, modelo: 100, numero_serie: 100
};

function lerTexto(campo, valor, obrigatorio) {
  const vazio =
    valor === undefined ||
    valor === null ||
    (typeof valor === 'string' && valor.trim() === '');

  if (vazio) {
    if (obrigatorio) {
      return { erro: `O campo ${campo} é obrigatório.` };
    }
    return { valor: null };
  }

  if (typeof valor !== 'string') {
    return { erro: `O campo ${campo} deve ser um texto.` };
  }

  const texto = valor.trim();
  if (texto.length > TAMANHOS[campo]) {
    return { erro: `O campo ${campo} deve ter no máximo ${TAMANHOS[campo]} caracteres.` };
  }

  return { valor: texto };
}

function idValido(valor) {
  const numero = Number(valor);
  return Number.isInteger(numero) && numero > 0;
}

async function cadastrar(req, res) {
  try {
    const dados = {};

    for (const campo of OBRIGATORIOS) {
      const resultado = lerTexto(campo, req.body[campo], true);
      if (resultado.erro) {
        return res.status(400).json({ erro: resultado.erro });
      }
      dados[campo] = resultado.valor;
    }

    for (const campo of OPCIONAIS) {
      const resultado = lerTexto(campo, req.body[campo], false);
      if (resultado.erro) {
        return res.status(400).json({ erro: resultado.erro });
      }
      dados[campo] = resultado.valor;
    }

    if (!idValido(req.body.cliente_id)) {
      return res.status(400).json({ erro: 'O campo cliente_id é obrigatório e deve ser um número válido.' });
    }
    dados.cliente_id = Number(req.body.cliente_id);

    const existe = await equipamentoModel.clienteExiste(dados.cliente_id);
    if (!existe) {
      return res.status(404).json({ erro: 'Cliente não encontrado.' });
    }

    const novoId = await equipamentoModel.cadastrar(dados, req.usuario.id);
    const equipamento = await equipamentoModel.buscarPorId(novoId);

    return res.status(201).json({ mensagem: 'Equipamento cadastrado com sucesso.', equipamento });
  } catch (erro) {
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Já existe um equipamento com esse patrimônio.' });
    }
    console.error(erro);
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
}

async function atualizar(req, res) {
  try {
    if (!idValido(req.params.id)) {
      return res.status(400).json({ erro: 'Identificador inválido.' });
    }
    const id = Number(req.params.id);

    const equipamento = await equipamentoModel.buscarPorId(id);
    if (!equipamento) {
      return res.status(404).json({ erro: 'Equipamento não encontrado.' });
    }

    if (!equipamento.ativo) {
      return res.status(409).json({ erro: 'Equipamento desativado não pode ser alterado.' });
    }

    if (req.body.patrimonio !== undefined && String(req.body.patrimonio).trim() !== equipamento.patrimonio) {
      return res.status(400).json({ erro: 'O patrimônio não pode ser alterado.' });
    }
    if (req.body.cliente_id !== undefined && Number(req.body.cliente_id) !== equipamento.cliente_id) {
      return res.status(400).json({ erro: 'O cliente do equipamento não pode ser alterado.' });
    }
    const mudancas = [];
    for (const campo of EDITAVEIS) {
      if (req.body[campo] === undefined) {
        continue; 
      }

      const obrigatorio = OBRIGATORIOS.includes(campo);
      const resultado = lerTexto(campo, req.body[campo], obrigatorio);
      if (resultado.erro) {
        return res.status(400).json({ erro: resultado.erro });
      }

      if (resultado.valor !== equipamento[campo]) {
        mudancas.push({ campo: campo, anterior: equipamento[campo], novo: resultado.valor });
      }
    }

    if (mudancas.length === 0) {
      return res.status(200).json({ mensagem: 'Nenhuma alteração foi feita.', equipamento });
    }

    const atualizou = await equipamentoModel.atualizar(id, mudancas, req.usuario.id);
    if (!atualizou) {
      return res.status(409).json({ erro: 'Equipamento desativado não pode ser alterado.' });
    }

    const equipamentoNovo = await equipamentoModel.buscarPorId(id);
    return res.status(200).json({ mensagem: 'Equipamento atualizado com sucesso.', equipamento: equipamentoNovo });
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
}

async function desativar(req, res) {
  try {
    if (!idValido(req.params.id)) {
      return res.status(400).json({ erro: 'Identificador inválido.' });
    }
    const id = Number(req.params.id);

    const equipamento = await equipamentoModel.buscarPorId(id);
    if (!equipamento) {
      return res.status(404).json({ erro: 'Equipamento não encontrado.' });
    }

    const desativou = await equipamentoModel.desativar(id, req.usuario.id);
    if (!desativou) {
      return res.status(409).json({ erro: 'Equipamento já está desativado.' });
    }

    return res.status(200).json({ mensagem: 'Equipamento desativado com sucesso. O histórico foi preservado.' });
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ erro: 'Erro interno do servidor.' });
  }
}

module.exports = { cadastrar, atualizar, desativar };