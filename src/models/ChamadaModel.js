const mysql = require("mysql2/promise");
const EventoModel = require("./EventoModel");

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT || 3306),
    waitForConnections: true,
    connectionLimit: 10
});

class ChamadaModel {
    static async assumirChamado(id_chamado, id_tecnico) {
        const conexao = await pool.getConnection();

        try {
            await conexao.beginTransaction();

            const [linhas] = await conexao.execute(
                "SELECT st_situacao, id_tecnico FROM tb_chamados WHERE id_chamado = ? FOR UPDATE",
                [id_chamado]
            );

            if (!linhas[0]) {
                await conexao.rollback();
                return "nao_encontrado";
            }

            if (linhas[0].st_situacao !== "Aberto" || linhas[0].id_tecnico !== null) {
                await conexao.rollback();
                return "conflito";
            }

            const [resultado] = await conexao.execute(
                `UPDATE tb_chamados
                 SET st_situacao = 'Em atendimento', id_tecnico = ?, dt_atualizacao = NOW()
                 WHERE id_chamado = ? AND st_situacao = 'Aberto' AND id_tecnico IS NULL`,
                [id_tecnico, id_chamado]
            );

            if (resultado.affectedRows === 0) {
                await conexao.rollback();
                return "conflito";
            }

            await EventoModel.registrar(conexao, {
                id_chamado,
                id_autor: id_tecnico,
                tp_evento: "CHAMADO_ASSUMIDO",
                ds_registro: "Chamado assumido",
                ds_valor_anterior: "Aberto",
                ds_valor_novo: "Em atendimento"
            });

            await conexao.commit();
            return "ok";
        } catch (erro) {
            await conexao.rollback();
            throw erro;
        } finally {
            conexao.release();
        }
    }

    static async buscarPorId(id_chamado) {
    const [linhas] = await pool.execute(
        "SELECT * FROM tb_chamados WHERE id_chamado = ?",
        [id_chamado]
    );
    return linhas[0];
}

    static async alterarPrioridade(id_chamado, id_tecnico, st_prioridade, ds_justificativa) {
        const conexao = await pool.getConnection();

        try {
            await conexao.beginTransaction();

            const [linhas] = await conexao.execute(
                "SELECT st_prioridade, id_tecnico FROM tb_chamados WHERE id_chamado = ? FOR UPDATE",
                [id_chamado]
            );

            if (!linhas[0]) {
                await conexao.rollback();
                return "nao_encontrado";
            }

            if (linhas[0].id_tecnico !== id_tecnico) {
                await conexao.rollback();
                return "sem_permissao";
            }

            const prioridadeAnterior = linhas[0].st_prioridade;

            await conexao.execute(
                "UPDATE tb_chamados SET st_prioridade = ?, dt_atualizacao = NOW() WHERE id_chamado = ?",
                [st_prioridade, id_chamado]
            );

            await EventoModel.registrar(conexao, {
                id_chamado,
                id_autor: id_tecnico,
                tp_evento: "PRIORIDADE_ALTERADA",
                ds_registro: ds_justificativa,
                ds_valor_anterior: prioridadeAnterior,
                ds_valor_novo: st_prioridade
            });

            await conexao.commit();
            return "ok";
        } catch (erro) {
            await conexao.rollback();
            throw erro;
        } finally {
            conexao.release();
        }
    }

    static async buscarEquipamentoPorId(conexao, idEquipamento) {
        const sql = 'SELECT id_equipamento, id_cliente, ic_ativo FROM tb_equipamentos WHERE id_equipamento = ?';
        const resultado = await conexao.execute(sql, [idEquipamento]);
        const linhas = resultado[0];
        
        return linhas [0];
    }
    static async criar(conexao, dadosChamado) {
        const sql = `INSERT INTO tb_chamados (ds_titulo, ds_descricao, st_situacao, st_prioridade, id_cliente, id_equipamento)
        VALUES (?, ?, 'Aberto', 'normal', ?, ?)`;

        let idEquipamento = null;
        if (dadosChamado.idEquipamento) {
            idEquipamento = dadosChamado.idEquipamento;
        }

        const resultado = await conexao.execute(sql, [
            dadosChamado.titulo,
            dadosChamado.descricao,
            dadosChamado.idCliente,
            idEquipamento
        ]);

        const infoInsercao = resultado [0];
        return infoInsercao.insertId;
    }
}

module.exports = ChamadaModel;
