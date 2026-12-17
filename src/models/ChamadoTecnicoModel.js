const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),
    waitForConnections: true,
    connectionLimit: 10
});

class ChamadoTecnicoModel {

    static async listagemTecnica({ situacao, prioridade, idTecnico }) {
        const condicoes = [];
        const valores = [];

        if (situacao)   { condicoes.push("c.st_situacao = ?");   valores.push(situacao); }
        if (prioridade) { condicoes.push("c.st_prioridade = ?"); valores.push(prioridade); }
        if (idTecnico)  { condicoes.push("c.id_tecnico = ?");    valores.push(idTecnico); }

        const where = condicoes.length ? "WHERE " + condicoes.join(" AND ") : "";

        const sql = `SELECT c.id_chamado, c.ds_titulo, c.st_situacao, c.st_prioridade,
                            c.id_equipamento, c.dt_criacao, c.dt_atualizacao,
                            cli.nm_usuario AS nm_cliente,
                            tec.nm_usuario AS nm_tecnico
                       FROM tb_chamados c
                       JOIN tb_usuarios cli ON cli.id_usuario = c.id_cliente
                       LEFT JOIN tb_usuarios tec ON tec.id_usuario = c.id_tecnico
                       ${where}
                      ORDER BY FIELD(c.st_prioridade, 'urgente', 'alta', 'normal'),
                               c.dt_criacao ASC, c.id_chamado ASC`;
        const [itens] = await pool.execute(sql, valores);
        return itens;
    }

    static async buscarDetalhes(id_chamado) {
        const [linhas] = await pool.execute(
            `SELECT c.id_chamado, c.ds_titulo, c.ds_descricao, c.st_situacao, c.st_prioridade,
                    c.id_cliente, c.id_tecnico, c.id_equipamento, c.dt_criacao, c.dt_atualizacao,
                    cli.nm_usuario AS nm_cliente, cli.ds_email AS ds_email_cliente,
                    tec.nm_usuario AS nm_tecnico,
                    e.cd_patrimonio, e.tp_equipamento, e.ds_equipamento, e.ds_localizacao
               FROM tb_chamados c
               JOIN tb_usuarios cli ON cli.id_usuario = c.id_cliente
               LEFT JOIN tb_usuarios tec ON tec.id_usuario = c.id_tecnico
               LEFT JOIN tb_equipamentos e ON e.id_equipamento = c.id_equipamento
              WHERE c.id_chamado = ?`,
            [id_chamado]
        );
        return linhas[0];
    }

    static async listarHistorico(id_chamado) {
        const [linhas] = await pool.execute(
            `SELECT h.id_historico_chamado, h.tp_evento, h.st_visibilidade, h.ds_registro,
                    h.ds_valor_anterior, h.ds_valor_novo, h.dt_criacao,
                    u.nm_usuario AS nm_autor
               FROM tb_historico_chamados h
               JOIN tb_usuarios u ON u.id_usuario = h.id_autor
              WHERE h.id_chamado = ?
              ORDER BY h.dt_criacao ASC, h.id_historico_chamado ASC`,
            [id_chamado]
        );
        return linhas;
    }

    // usado pela parte 13
    static async buscarPorId(id_chamado) {
        return ChamadoTecnicoModel.buscarDetalhes(id_chamado);
    }

    // usado pela parte 13: resolver, confirmar e reabrir
    static async atualizarSituacao(id_chamado, situacao, solucao, justificativa, idAutor) {
        const EVENTOS = {
            "Resolvido": "resolucao",
            "Encerrado": "encerramento",
            "Em atendimento": "reabertura"
        };

        if (!EVENTOS[situacao]) {
            throw new Error(`Situação inválida para transição: ${situacao}`);
        }

        const conexao = await pool.getConnection();
        try {
            await conexao.beginTransaction();

            const [linhas] = await conexao.execute(
                "SELECT st_situacao FROM tb_chamados WHERE id_chamado = ? FOR UPDATE",
                [id_chamado]
            );
            const anterior = linhas[0]?.st_situacao;

            const esperada = situacao === "Resolvido" ? "Em atendimento" : "Resolvido";
            if (!linhas.length || anterior !== esperada) {
                await conexao.rollback();
                return false;
            }

            await conexao.execute(
                "UPDATE tb_chamados SET st_situacao = ? WHERE id_chamado = ?",
                [situacao, id_chamado]
            );

            await conexao.execute(
                `INSERT INTO tb_historico_chamados
                    (id_chamado, id_autor, tp_evento, st_visibilidade, ds_registro,
                     ds_valor_anterior, ds_valor_novo)
                 VALUES (?, ?, ?, 'publico', ?, ?, ?)`,
                [
                    id_chamado,
                    idAutor,
                    EVENTOS[situacao],
                    solucao || justificativa || "Solução confirmada pelo cliente",
                    anterior,
                    situacao
                ]
            );

            await conexao.commit();
            return true;
        } catch (erro) {
            await conexao.rollback().catch(() => {});
            throw erro;
        } finally {
            conexao.release();
        }
    }
}

module.exports = ChamadoTecnicoModel;