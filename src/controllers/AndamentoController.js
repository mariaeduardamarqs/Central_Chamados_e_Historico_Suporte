const AndamentoModel = require("../models/AndamentoModel");

class ErroValidacao extends Error {}

class AndamentoController {
    static tratarErro(res, erro) {
        if (erro instanceof ErroValidacao) {
            return res.status(400).json({ erro: erro.message });
        }

        console.error(erro.code || erro.message);
        return res.status(500).json({ erro: "Falha interna ao processar o andamento." });
    }

    static lerId(req) {
        const id_chamado = parseInt(req.params.id, 10);
        if (Number.isNaN(id_chamada) || id_chamada <= 0) {
            throw new ErroValidacao("Parâmetro id_chamado inválido.");
        }
        return id_chamada;
    }

    static validarRegistro(corpo) {
        const ds_registro = typeof corpo?.ds_registro === "string" ? corpo.ds_registro.trim() : "";
        if (!ds_registro || ds_registro.length > 1000) {
            throw new ErroValidacao("ds_registro é obrigatória e deve ter até 1000 caracteres.");
        }
        return ds_registro;
    }

    static async pedirInformacao(req, res) {
        try {
            const id_chamado = AndamentoController.lerId(req);
            const ds_registro = AndamentoController.validarRegistro(req.body);
            const id_autor = Number(req.usuario?.id_usuario);

            const chamada = await AndamentoModel.buscarChamadaPorId(id_chamado);
            if (!chamada) {
                return res.status(404).json({ erro: `Chamado ${id_chamado} não encontrado.` });
            }

            if (chamada.id_tecnico !== id_autor) {
                return res.status(403).json({ erro: "Somente o técnico responsável pode pedir informação." });
            }

            const alterou = await AndamentoModel.pedirInformacao({
                id_chamada,
                id_tecnico: id_autor,
                ds_registro
            });

            if (!alterou) {
                return res.status(409).json({ erro: "O chamado não está em atendimento." });
            }

            return res.status(200).json({
                mensagem: "Informação solicitada com sucesso.",
                st_situacao: "Aguardando cliente"
            });
        } catch (erro) {
            return AndamentoController.tratarErro(res, erro);
        }
    }

    static async responderInformacao(req, res) {
        try {
            const id_chamado = AndamentoController.lerId(req);
            const ds_registro = AndamentoController.validarRegistro(req.body);
            const id_autor = Number(req.usuario?.id_usuario);

            const chamada = await AndamentoModel.buscarChamadaPorId(id_chamado);
            if (!chamada || chamada.id_cliente !== id_autor) {
                return res.status(404).json({ erro: `Chamado ${id_chamado} não encontrado.` });
            }

            const alterou = await AndamentoModel.responderInformacao({
                id_chamada,
                id_cliente: id_autor,
                ds_registro
            });

            if (!alterou) {
                return res.status(409).json({ erro: "O chamado não está aguardando o cliente." });
            }

            return res.status(200).json({
                mensagem: "Resposta registrada com sucesso.",
                st_situacao: "Em atendimento"
            });
        } catch (erro) {
            return AndamentoController.tratarErro(res, erro);
        }
    }
}

module.exports = AndamentoController;