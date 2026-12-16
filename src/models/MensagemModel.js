const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, port: Number(process.env.DB_PORT), waitForConnections: true, connectionLimit: 10, flags:["FOUND_ROWS"] 
});

class MensagemModel {
    static async listarPorChamado(id_chamado, somentePublicos) {
        const filtro = somentePublicos ? "AND h.st_visibilidade = 'publico'" : "";
        const [linhas] = await pool.execute(
            `SELECT h.*, u.nm_usuario FROM tb_historico_chamados h JOIN tb_usuarios u ON u.id_usuario = h.id_autor WHERE h.id_chamado = ? ${filtro} ORDER BY h.dt_criacao, h.id_historico_chamado`,
            [id_chamado]
        );
        return linhas;
    }

    static async registrar({ id_chamado, id_autor, tp_evento, ds_registro}) {
        const visibilidadePorEvento = {
            mensagem_publica: 'publico',
            procedimento_interno: 'interno'
        };

        const st_visibilidade = visibilidadePorEvento[tp_evento];

        if (!st_visibilidade) {
            throw new Error(`Tipo de evento inválido: ${tp_evento}`);
        }
        const [resultado] = await pool.execute(
            `INSERT INTO tb_historico_chamados
            (id_chamado, id_autor, tp_evento, st_visibilidade, ds_registro, ds_valor_anterior, ds_valor_novo) VALUES (?, ?, ?, ?, ?, NULL, NULL)`,
            [
                id_chamado,
                id_autor,
                tp_evento,
                st_visibilidade,
                ds_registro.trim()
            ]
        );

        return resultado.insertId
    }
}

module.exports = MensagemModel