const db = require('../config/db');
const mysql = require("mysql2/promise");
const pool = mysql.createPool({
    host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, port: Number(process.env.DB_PORT), waitForConnections: true, connectionLimit: 10, flags: ["FOUND_ROWS"]
});

const COLUNAS = "id_equipamento, cd_patrimonio, tp_equipamento, ds_equipamento, ds_localizacao, nm_fabricante, nm_modelo, nr_serie";
const COLUNAS_EDITAVEIS = {
    tipo: "tp_equipamento",
    descricao: "ds_equipamento",
    localizacao: "ds_localizacao",
    fabricante: "nm_fabricante",
    modelo: "nm_modelo",
    numero_serie: "nr_serie"
};

class EquipamentoModel{
    static async listarEquipamentosDoCliente(id_cliente){
            const sql = `SELECT ${COLUNAS} FROM tb_equipamentos WHERE id_cliente = ? AND ic_ativo = 1 ORDER BY id_equipamento DESC`;
            const [linhas] = await pool.execute(sql, [id_cliente]);
            return linhas
    }

    static async buscarEquipamentosDoCliente(id_equipamento, id_cliente){
        const sql = `SELECT ${COLUNAS} FROM tb_equipamentos WHERE id_equipamento = ? AND id_cliente = ? AND ic_ativo = 1,`;
        const [linhas] = await pool.execute(sql, [id_equipamento, id_cliente]);
        return linhas[0];
    }

    static async buscarPorId(id) {
        const [linhas] = await db.query(
            `SELECT id_equipamento, cd_patrimonio AS patrimonio,
                    tp_equipamento AS tipo, ds_equipamento AS descricao,
                    ds_localizacao AS localizacao, nm_fabricante AS fabricante,
                    nm_modelo AS modelo, nr_serie AS numero_serie,
                    id_cliente AS cliente_id, ic_ativo AS ativo
             FROM tb_equipamentos
             WHERE id_equipamento = ?`,
            [id]
        );
        return linhas[0];
    }

    static async clienteExiste(clienteId) {
        const [linhas] = await db.query(
            "SELECT id_usuario FROM tb_usuarios WHERE id_usuario = ? AND tp_perfil = 'cliente'",
            [clienteId]
        );
        return linhas.length > 0;
    }

    static async cadastrar(dados, usuarioId) {
        const conexao = await db.getConnection();
        try {
            await conexao.beginTransaction();

            const [resultado] = await conexao.query(
            `INSERT INTO tb_equipamentos
                (cd_patrimonio, tp_equipamento, ds_equipamento, ds_localizacao,
                 nm_fabricante, nm_modelo, nr_serie, id_cliente)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                dados.patrimonio, dados.tipo, dados.descricao, dados.localizacao, dados.fabricante,dados.modelo, dados.numero_serie, dados.cliente_id
            ]
            );

            const equipamentoId = resultado.insertId;

            await conexao.query(
            `INSERT INTO tb_historico_equipamentos
                (id_equipamento, id_tecnico, tp_acao, ds_detalhes)
             VALUES (?, ?, 'cadastro', ?)`,
            [equipamentoId, usuarioId, `Cadastro do equipamento ${dados.patrimonio}.`]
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
            const mudancasMapeadas = mudancas.map((mudanca) => {
                const coluna = COLUNAS_EDITAVEIS[mudanca.campo];
                if (!coluna) {
                    throw new Error(`Campo de equipamento não editável: ${mudanca.campo}`);
                }
                return { ...mudanca, coluna };
            });
            const parteSet = mudancasMapeadas.map((m) => `${m.coluna} = ?`).join(', ');
            const valores = mudancasMapeadas.map((m) => m.novo);

            const [resultado] = await conexao.query(
            `UPDATE tb_equipamentos
             SET ${parteSet}
             WHERE id_equipamento = ? AND ic_ativo = 1`,
            [...valores, id]
            );

            if (resultado.affectedRows === 0) {
            await conexao.rollback();
            return false;
            }
            for (const m of mudancasMapeadas) {
            await conexao.query(
                `INSERT INTO tb_historico_equipamentos
                (id_equipamento, id_tecnico, tp_acao, ds_detalhes)
                VALUES (?, ?, 'atualizacao', ?)`,
                [id, usuarioId, `Campo ${m.campo} atualizado.`]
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
            'UPDATE tb_equipamentos SET ic_ativo = 0 WHERE id_equipamento = ? AND ic_ativo = 1',
            [id]
            );

            if (resultado.affectedRows === 0) {
            await conexao.rollback();
            return false;
            }

            await conexao.query(
            `INSERT INTO tb_historico_equipamentos
                (id_equipamento, id_tecnico, tp_acao, ds_detalhes)
             VALUES (?, ?, 'desativacao', ?)`,
            [id, usuarioId, 'Equipamento desativado pelo técnico.']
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

    static async buscarHistoricoPorPatrimonio(cd_patrimonio) {
        const [equipamentos] = await db.execute(
            `SELECT * FROM tb_equipamentos WHERE cd_patrimonio = ?`,
            [cd_patrimonio]
        );

        if (equipamentos.length === 0) {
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
        }
    }
}

module.exports = EquipamentoModel;