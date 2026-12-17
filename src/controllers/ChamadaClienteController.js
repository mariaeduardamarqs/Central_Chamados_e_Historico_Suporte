const ChamadaClienteModel = require("../models/ChamadaClienteModel");

const SITUACOES = ["Aberto", "Em atendimento", "Aguardando cliente", "Resolvido", "Encerrado"];
const PRIORIDADES = ["baixa", "normal", "alta", "urgente"]; // ajustar conforme o banco

const ChamadaClienteController = {
    async listar(req, res) {
        try {
            const { situacao, prioridade } = req.query;

            if (situacao && !SITUACOES.includes(situacao)) {
                return res.status(400).json({ erro: "Situação inválida." });
            }
            if (prioridade && !PRIORIDADES.includes(prioridade)) {
                return res.status(400).json({ erro: "Prioridade inválida." });
            }

            const chamados = await ChamadaClienteModel.listarPorCliente(
                req.usuario.id_usuario,
                { situacao, prioridade }
            );
            return res.status(200).json(chamados);
        } catch (err) {
            console.error(err); // detalhe só no servidor
            return res.status(500).json({ erro: "Erro interno do servidor." });
        }
    },

    async detalhar(req, res) {
        try {
            const id = Number(req.params.id);
            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({ erro: "Identificador inválido." });
            }

            const chamado = await ChamadaClienteModel.buscarDoCliente(id, req.usuario.id_usuario);
            if (!chamado) {
                return res.status(404).json({ erro: "Chamado não encontrado." });
            }
            return res.status(200).json(chamado);
        } catch (err) {
            console.error(err);
            return res.status(500).json({ erro: "Erro interno do servidor." });
        }
    },
};

module.exports = ChamadaClienteController;