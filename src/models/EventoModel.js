const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, port: Number(process.env.DB_PORT), waitForConnections: true, connectionLimit: 10, flags:["FOUND_ROWS"] 
}); 

const VISIBILIDADE = {
    CHAMADO_ABERTO: "PUBLICO",
    CHAMADO_ASSUMIDO: "PUBLICO",
    PRIORIDADE_ALTERADA: "INTERNO",
    MENSAGEM_PUBLICA: "PUBLICO",
    PROCEDIMENTO_INTERNO: "INTERNO",
    INFORMACAO_SOLICITADA: "PUBLICO",
    INFORMACAO_RESPONDIDA: "PUBLICO",
    CHAMADO_RESOLVIDO: "PUBLICO",
    CHAMADO_REABERTO: "PUBLICO",
    CHAMADO_ENCERRADO: "PUBLICO"
};

class EventoModel {
    static async registrar(conexao, { id_chamado, id_autor, tp_evento, ds_registro, ds_valor_anterior = null, ds_valor_novo = null }) {
        const st_visibilidade = VISIBILIDADE[tp_evento];
        if (!st_visibilidade) {
            throw new Error(`Tipo de evento inválido: ${tp_evento}`);
        }

        await conexao.execute(
            "INSERT INTO tb_historico_chamados (id_chamado, id_autor, tp_evento, st_visibilidade, ds_registro, ds_valor_anterior, ds_valor_novo) VALUES (?, ?, ?, ?, ?, ?, ?)",
            [id_chamado, id_autor, tp_evento, st_visibilidade, ds_registro, ds_valor_anterior, ds_valor_novo]
        );
    }

    static async buscarChamado(id_chamado) {
        const [linhas] = await pool.execute("SELECT id_chamado, id_cliente FROM tb_chamados WHERE id_chamado = ?", [id_chamado]);
        return linhas[0];
    }

    static async listarPorChamado(id_chamado, somentePublicos) {
        const filtro = somentePublicos ? "AND h.st_visibilidade = 'publico'" : "";
        const [linhas] = await pool.execute(
            `SELECT h.*, u.nm_usuario FROM tb_historico_chamados h JOIN tb_usuarios u ON u.id_usuario = h.id_autor WHERE h.id_chamado = ? ${filtro} ORDER BY h.dt_criacao, h.id_historico_chamado`,
            [id_chamado]
        );
        return linhas;
    }
}

module.exports = EventoModel