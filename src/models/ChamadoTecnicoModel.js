const mysql = require('mysql2/promise');
const pool = mysql.createPool({
    host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, port: Number(process.env.DB_PORT), waitForConnections: true, connectionLimit: 10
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
}

module.exports = ChamadoTecnicoModel;