const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, port: Number(process.env.DB_PORT), waitForConnections: true, connectionLimit: 10, flags:["FOUND_ROWS"] 
});

class ChamadaModel {
    static async listarTodos (ds_categoria) {
        if (ds_categoria){
            const [linhas] = await pool.execute("SELECT * FROM tb_chamadas WHERE ds_categoria = ? ORDER BY id_chamada DESC", [ds_categoria]);
            return linhas;
        }

        const [linhas] = await pool.execute("SELECT * FROM tb_chamadas ORDER BY id_chamada DESC");
        return linhas;
    }

    static async buscarPorId(id_chamada) {
        const [linhas] = await pool.execute("SELECT * FROM tb_chamadas WHERE id_chamada = ?", [id_chamada]);
        return linhas[0];
    } 

}

module.exports = ChamadaModel
//teste