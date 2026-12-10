const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME, port: Number(process.env.DB_PORT),
    waitForConnections: true, connectionLimit: 10
});

class AndamentoModel {
    static async pedirInformacao(id_chamada, id_usuario, mensagem) {
        // aguardando informação do banco de dados, mas o usuário precisa ser o autor do chamado
    }

    static async responderInformacao(id_chamada, id_usuario, mensagem) {
        // parecido, mas o usuário precisa ser o autor do chamado
    }
}

module.exports = AndamentoModel;