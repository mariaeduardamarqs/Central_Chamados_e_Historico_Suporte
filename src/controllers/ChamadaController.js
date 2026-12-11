const ChamadaView = require('../views/ChamadaView');
const ChamadaModel = require('../models/ChamadaModel');

class ChamadaController {
    // quem for fazer tratar erro coloca aqui

    // NOTA IMPORTANTE, AS DUAS FUNÇÕES ABAIXO ACABARAM SENDO FEITAS ERRONEAMENTE POIS NÃO ERA A MINHA FUNÇÃO, ENTÃO PEÇO QUE ANALISEM SE VÃO REAPROVEITAR OU NÃO
    static async listar(req, res) {
        try {
            const { ds_categoria } = req.query;
            const chamadas = await ChamadaModel.listarTodos(ds_categoria);
            return res.status(200).json(ChamadaView.sucesso("Listado com sucesso.", chamadas, 200));
        } catch (erro) {
            return ChamadaController.tratarErro(res, erro);
        }
    }

    static async buscarPorId(req, res) {
        try {
            const id_chamada = parseInt(req.params.id, 10);
            if (isNaN(id_chamada) || id_chamada <= 0) {
                return res.status(400).json(ChamadaView.erro("Parâmetro inválido.", 400));
            }

            const chamada = await ChamadaModel.buscarPorId(id_chamada);
            if (!chamada) {
                return res.status(404).json(ChamadaView.erro(`Registro ${id_chamada} não encontrado.`, 404));
            }
            return res.status(200).json(ChamadaView.sucesso("Registro localizado.", chamada, 200));
        } catch (erro) {
            return ChamadaController.tratarErro(res, erro);
        }
    }

    static async assumir(req, res) {
        try {
            const id_chamado = Number(req.params.id);
            const id_tecnico = Number(req.body.id_tecnico);

            if (!id_chamado || !id_tecnico) {
                return res.status(400).json({ mensagem: "Informe o chamado e o tecnico" });
            }

            const resultado = await ChamadaModel.assumirChamado(id_chamado, id_tecnico);

            if (resultado === "nao_encontrado") {
                return res.status(404).json({ mensagem: "Chamado nao encontrado" });
            }

            if (resultado === "conflito") {
                return res.status(409).json({ mensagem: "Chamado ja assumido por outro tecnico" });
            }

            return res.status(200).json({ mensagem: "Chamado assumido com sucesso" });
        } catch (erro) {
            return res.status(500).json({ mensagem: "Erro ao assumir chamado" });
        }
    }

    static async alterarPrioridade(req, res) {
        try {
            const id_chamado = Number(req.params.id);
            const id_tecnico = Number(req.body.id_tecnico);
            const { st_prioridade, ds_justificativa } = req.body;

            if (!id_chamado || !id_tecnico || !st_prioridade || !ds_justificativa) {
                return res.status(400).json({ mensagem: "Preencha todos os campos obrigatorios" });
            }

            const resultado = await ChamadaModel.alterarPrioridade(
                id_chamado,
                id_tecnico,
                st_prioridade,
                ds_justificativa
            );

            if (resultado === "nao_encontrado") {
                return res.status(404).json({ mensagem: "Chamado nao encontrado" });
            }

            if (resultado === "sem_permissao") {
                return res.status(403).json({ mensagem: "Apenas o tecnico responsavel pode alterar a prioridade" });
            }

            return res.status(200).json({ mensagem: "Prioridade alterada com sucesso" });
        } catch (erro) {
            return res.status(500).json({ mensagem: "Erro ao alterar prioridade" });
        }
    }

}

module.exports = ChamadaController
