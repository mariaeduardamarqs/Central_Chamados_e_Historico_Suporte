const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT || 3306),
    waitForConnections: true,
    connectionLimit: 10
});

class AndamentoModel {
    static async buscarChamadaPorId(id_chamada, conexao = pool) {
        const [linhas] = await conexao.execute(
            `SELECT id_chamado, st_situacao, id_cliente, id_tecnico
             FROM tb_chamados
             WHERE id_chamado = ?`,
            [id_chamada]
        );
        return linhas[0];
    }

    static async mudarSituacao({
        id_chamada,
        id_autor,
        st_situacao_atual,
        st_situacao_nova,
        tp_evento,
        ds_registro,
        coluna_autor
    }) {
        const conexao = await pool.getConnection();

        try {
            await conexao.beginTransaction();

            const [resultado] = await conexao.execute(
                `UPDATE tb_chamados
                 SET st_situacao = ?
                 WHERE id_chamado = ? AND st_situacao = ? AND ${coluna_autor} = ?`,
                [st_situacao_nova, id_chamada, st_situacao_atual, id_autor]
            );

            if (resultado.affectedRows === 0) {
                await conexao.rollback();
                return false;
            }

            await conexao.execute(
                `INSERT INTO tb_historico_chamados
                 (id_chamado, id_autor, tp_evento, st_visibilidade, ds_registro, ds_valor_anterior, ds_valor_novo)
                 VALUES (?, ?, ?, 'publico', ?, ?, ?)`,
                [
                    id_chamada,
                    id_autor,
                    tp_evento,
                    ds_registro,
                    st_situacao_atual,
                    st_situacao_nova
                ]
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

    static async pedirInformacao({ id_chamada, id_tecnico, ds_registro }) {
        return AndamentoModel.mudarSituacao({
            id_chamada,
            id_autor: id_tecnico,
            st_situacao_atual: "Em atendimento",
            st_situacao_nova: "Aguardando cliente",
            tp_evento: "pedido_informacao",
            ds_registro,
            coluna_autor: "id_tecnico"
        });
    }

    static async responderInformacao({ id_chamada, id_cliente, ds_registro }) {
        return AndamentoModel.mudarSituacao({
            id_chamada,
            id_autor: id_cliente,
            st_situacao_atual: "Aguardando cliente",
            st_situacao_nova: "Em atendimento",
            tp_evento: "resposta_informacao",
            ds_registro,
            coluna_autor: "id_cliente"
        });
    }
}

module.exports = AndamentoModel;