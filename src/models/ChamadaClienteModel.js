// TODO: ajustar para a conexão real quando o 02 entregar
const db = require("../config/db");

const COLUNAS_LISTA = `
    c.id_chamado, c.ds_titulo, c.st_situacao, c.st_prioridade,
    c.id_equipamento, c.dt_criacao, c.dt_atualizacao
`;

const ChamadaClienteModel = {
    async listarPorCliente(idCliente, { situacao, prioridade }) {
        let sql = `SELECT ${COLUNAS_LISTA} FROM tb_chamados c WHERE c.id_cliente = ?`;
        const params = [idCliente];

        if (situacao) {
            sql += " AND c.st_situacao = ?";
            params.push(situacao);
        }
        if (prioridade) {
            sql += " AND c.st_prioridade = ?";
            params.push(prioridade);
        }
        sql += " ORDER BY c.dt_criacao DESC";

        const [rows] = await db.execute(sql, params);
        return rows;
    },

    async buscarDoCliente(idChamado, idCliente) {
        const [rows] = await db.execute(
            `SELECT c.id_chamado, c.ds_titulo, c.ds_descricao, c.st_situacao, c.st_prioridade,
                    c.dt_criacao, c.dt_atualizacao,
                    e.id_equipamento, e.cd_patrimonio, e.tp_equipamento, e.ds_equipamento,
                    t.nm_usuario AS nm_tecnico
               FROM tb_chamados c
               LEFT JOIN tb_equipamentos e ON e.id_equipamento = c.id_equipamento
               LEFT JOIN tb_usuarios t     ON t.id_usuario = c.id_tecnico
              WHERE c.id_chamado = ? AND c.id_cliente = ?`,
            [idChamado, idCliente]
        );
        return rows[0] || null;
    },
};

module.exports = ChamadaClienteModel;