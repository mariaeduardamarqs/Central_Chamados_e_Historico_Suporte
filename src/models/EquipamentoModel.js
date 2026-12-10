const mysql = require("mysql2/promise");
const pool = mysql.createPool({
    host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, port: Number(process.env.DB_PORT), waitForConnections: true, connectionLimit: 10, flags:["FOUND_ROWS"] 
})

const COLUNAS = "id_equipamento, cd_patrimonio, ds_tipo, ds_equipamento, ds_localizacao, nm_fabricante, nm_modelo, nr_serie";

class EquipamentoModel {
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
}

module.exports = EquipamentoModel;