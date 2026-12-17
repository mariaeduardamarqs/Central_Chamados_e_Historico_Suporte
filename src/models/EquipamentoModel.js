const db = require('../config/db');
const mysql = require("mysql2/promise");
const pool = mysql.createPool({
    host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, port: Number(process.env.DB_PORT), waitForConnections: true, connectionLimit: 10, flags: ["FOUND_ROWS"]
});

const COLUNAS = "id_equipamento, cd_patrimonio, ds_tipo, ds_equipamento, ds_localizacao, nm_fabricante, nm_modelo, nr_serie";

class EquipamentoModel{
    static async listarEquipamentosDoCliente(id_cliente){
            const sql = `SELECT ${COLUNAS} FROM tb_equipamentos WHERE id_cliente = ? AND ic_ativo = 1 AND ds_tipo = ? ORDER BY id_equipamento DESC`;
            const [linhas] = await pool.execute(sql, [id_cliente]);
            return linhas
    }

    static async buscarEquipamentosDoCliente(id_equipamento, id_cliente){
        const sql = `SELECT ${COLUNAS} FROM tb_equipamentos WHERE id_equipamento = ? AND id_cliente = ? AND ic_ativo = 1,`;
        const [linhas] = await pool.execute(sql, [id_equipamento, id_cliente]);
        return linhas[0];
    }

    static async buscarPorId(id) {
        const [linhas] = await db.query('SELECT * FROM equipamentos WHERE id = ?', [id]);
        return linhas[0];
    }

    static async clienteExiste(clienteId) {
        const [linhas] = await db.query(
            "SELECT id FROM usuarios WHERE id = ? AND perfil = 'cliente'",
            [clienteId]
        );
        return linhas.length > 0;
    }

    static async cadastrar(dados, usuarioId) {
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

    static async atualizar(id, mudancas, usuarioId) {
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

    static async desativar(id, usuarioId) {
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
}
 mysql = require("mysql2/promise");
 pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),
  waitForConnections: true,
  connectionLimit: 10,
  flags: ["FOUND_ROWS"]
});


class EquipamentoModel {
  static async buscarHistoricoPorPatrimonio(cd_patrimonio) {
    const [linhasEquipamento] = await pool.execute(
      "SELECT * FROM tb_equipamentos WHERE cd_patrimonio = ?",
      [cd_patrimonio]
    );

    if (linhasEquipamento.length === 0) {
      return null;
    }

    const equipamento = linhasEquipamento[0];

    const [alteracoes] = await pool.execute(
      `SELECT h.*, u.nm_usuario as nm_tecnico 
       FROM tb_historico_equipamentos h
       LEFT JOIN tb_usuarios u ON u.id_usuario = h.id_tecnico
       WHERE h.id_equipamento = ? ORDER BY h.dt_criacao ASC`,
      [equipamento.id_equipamento]
    );

    const [chamados] = await pool.execute(
      `SELECT c.*, u.nm_usuario as nm_tecnico 
       FROM tb_chamados c
       LEFT JOIN tb_usuarios u ON u.id_usuario = c.id_tecnico
       WHERE c.id_equipamento = ? ORDER BY c.id_chamado ASC`,
      [equipamento.id_equipamento]
    );

    return {
      equipamento: equipamento,
      alteracoes_cadastrais: alteracoes,
      atendimentos_anteriores: chamados,
      total_atendimentos: chamados.length
    };
  }
}


module.exports = EquipamentoModel;