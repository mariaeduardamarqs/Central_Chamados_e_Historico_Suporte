const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT)
});

class ChamadaModel {
    static async assumirChamado(id_chamado, id_tecnico) {
        const [linhas] = await pool.execute(
            "SELECT st_situacao, id_tecnico FROM tb_chamados WHERE id_chamado = ?",
            [id_chamado]
        );

        if (!linhas[0]) return "nao_encontrado";
        if (linhas[0].st_situacao !== "Aberto" || linhas[0].id_tecnico !== null) {
            return "conflito";
        }

        const [resultado] = await pool.execute(
            "UPDATE tb_chamados SET st_situacao = ?, id_tecnico = ?, dt_atualizacao = NOW() WHERE id_chamado = ? AND st_situacao = ? AND id_tecnico IS NULL",
            ["Em atendimento", id_tecnico, id_chamado, "Aberto"]
        );

        if (resultado.affectedRows === 0) return "conflito";

        await pool.execute(
            "INSERT INTO tb_historico_chamados (id_chamado, id_autor, tp_evento, st_visibilidade, ds_registro, ds_valor_anterior, ds_valor_novo, dt_criacao) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())",
            [id_chamado, id_tecnico, "ATRIBUICAO", "INTERNO", "Chamado assumido", "Aberto", "Em atendimento"]
        );

        return "ok";
    }

    static async alterarPrioridade(id_chamado, id_tecnico, st_prioridade, ds_justificativa) {
        const [linhas] = await pool.execute(
            "SELECT st_prioridade, id_tecnico FROM tb_chamados WHERE id_chamado = ?",
            [id_chamado]
        );

        if (!linhas[0]) return "nao_encontrado";
        if (linhas[0].id_tecnico !== id_tecnico) return "sem_permissao";

        const prioridadeAntiga = linhas[0].st_prioridade;

        await pool.execute(
            "UPDATE tb_chamados SET st_prioridade = ?, dt_atualizacao = NOW() WHERE id_chamado = ?",
            [st_prioridade, id_chamado]
        );

        await pool.execute(
            "INSERT INTO tb_historico_chamados (id_chamado, id_autor, tp_evento, st_visibilidade, ds_registro, ds_valor_anterior, ds_valor_novo, dt_criacao) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())",
            [id_chamado, id_tecnico, "ALTERACAO_PRIORIDADE", "INTERNO", ds_justificativa, prioridadeAntiga, st_prioridade]
        );

        return "ok";
    }

    static async buscarEquipamentoPorId(conexao, idEquipamento) {
        const sql = 'SELECT id_equipamento, id_cliente, ic_ativo FROM tb_equipamentos WHERE id_equipamento = ?';
        const resultado = await conexao.execute(sql, [idEquipamento]);
        const linhas = resultado[0];
        
        return linhas [0];
    }
    static async criar(conexao, dadosChamado) {
        const sql = `INSERT INTO tb_chamados (ds_titulo, ds_descricao, st_situacao, st_prioridade, id_cliente, id_equipamento)
        VALUES (?, ? 'aberto', 'normal', ?, ?)`;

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
