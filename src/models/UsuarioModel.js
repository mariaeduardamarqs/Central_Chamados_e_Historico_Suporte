const mysql = require("mysql2/promise");

// Mesmo padrão de pool do ChamadaModel.
// Quando a função 02 entregar um pool único, trocar por ele.
const pool = mysql.createPool({
    host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME, port: Number(process.env.DB_PORT), waitForConnections: true, connectionLimit: 10, flags:["FOUND_ROWS"]
});

// ATENÇÃO: nomes de tabela e colunas PROVISÓRIOS (tb_usuarios, ds_email...).
// Ajustar aqui depois de combinar a nomenclatura com a função 03 (banco).
class UsuarioModel {
    // Usado no login: traz a senha para comparar
    static async buscarPorEmail(ds_email) {
        const [linhas] = await pool.execute(
            "SELECT id_usuario, nm_usuario, ds_email, ds_senha, ds_perfil FROM tb_usuarios WHERE ds_email = ?",
            [ds_email]
        );
        return linhas[0];
    }

    // Nunca devolve a senha
    static async buscarPorId(id_usuario) {
        const [linhas] = await pool.execute(
            "SELECT id_usuario, nm_usuario, ds_email, ds_perfil FROM tb_usuarios WHERE id_usuario = ?",
            [id_usuario]
        );
        return linhas[0];
    }
}

module.exports = UsuarioModel;
