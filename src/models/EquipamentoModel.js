const db = require('../config/db');
const mysql = require("mysql2/promise");
const pool = mysql.createPool({
    host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, port: Number(process.env.DB_PORT), waitForConnections: true, connectionLimit: 10, flags: ["FOUND_ROWS"]
});

async function buscarPorId(id) {
  const [linhas] = await db.query('SELECT * FROM equipamentos WHERE id = ?', [id]);
  return linhas[0];
}

async function clienteExiste(clienteId) {
  const [linhas] = await db.query(
    "SELECT id FROM usuarios WHERE id = ? AND perfil = 'cliente'",
    [clienteId]
  );
  return linhas.length > 0;
}

async function cadastrar(dados, usuarioId) {
  const conexao = await db.getConnection();
  try {
    await conexao.beginTransaction();

    const [resultado] = await conexao.query(
      `INSERT INTO equipamentos
        (patrimonio, tipo, descricao, localizacao, fabricante, modelo, numero_serie, cliente_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        dados.patrimonio, dados.tipo, dados.descricao, dados.localizacao, dados.fabricante,dados.modelo, dados.numero_serie, dados.cliente_id
      ]
    );

    const equipamentoId = resultado.insertId;

    await conexao.query(
      'INSERT INTO equipamento_historico (equipamento_id, acao, usuario_id) VALUES (?, ?, ?)',
      [equipamentoId, 'cadastro', usuarioId]
    );

    await conexao.commit();
    return equipamentoId;
  } catch (erro) {
    await conexao.rollback();
    throw erro;
  } finally {
    conexao.release();
  }
}

async function atualizar(id, mudancas, usuarioId) {
  const conexao = await db.getConnection();
  try {
    await conexao.beginTransaction();
    const parteSet = mudancas.map((m) => `${m.campo} = ?`).join(', ');
    const valores = mudancas.map((m) => m.novo);

    const [resultado] = await conexao.query(
      `UPDATE equipamentos SET ${parteSet} WHERE id = ? AND ativo = 1`,
      [...valores, id]
    );

    if (resultado.affectedRows === 0) {
      await conexao.rollback();
      return false;
    }
    for (const m of mudancas) {
      await conexao.query(
        `INSERT INTO equipamento_historico
          (equipamento_id, acao, campo, valor_anterior, valor_novo, usuario_id)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, 'atualizacao', m.campo, m.anterior, m.novo, usuarioId]
      );
    }

    await conexao.commit();
    return true;
  } catch (erro) {
    await conexao.rollback();
    throw erro;
  } finally {
    conexao.release();
  }
}

async function desativar(id, usuarioId) {
  const conexao = await db.getConnection();
  try {
    await conexao.beginTransaction();

    const [resultado] = await conexao.query(
      'UPDATE equipamentos SET ativo = 0 WHERE id = ? AND ativo = 1',
      [id]
    );

    if (resultado.affectedRows === 0) {
      await conexao.rollback();
      return false;
    }

    await conexao.query(
      'INSERT INTO equipamento_historico (equipamento_id, acao, usuario_id) VALUES (?, ?, ?)',
      [id, 'desativacao', usuarioId]
    );

    await conexao.commit();
    return true;
  } catch (erro) {
    await conexao.rollback();
    throw erro;
  } finally {
    conexao.release();
  }
}

module.exports = { buscarPorId, clienteExiste, cadastrar, atualizar, desativar };