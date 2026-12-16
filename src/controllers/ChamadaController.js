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
            const id_chamado = parseInt(req.params.id, 10);
            const id_tecnico = parseInt(req.body.id_tecnico, 10);

            if (isNaN(id_chamado) || id_chamado <= 0 || isNaN(id_tecnico) || id_tecnico <= 0) {
                return res.status(400).json(ChamadaView.erro("Informe um chamado e um técnico válidos.", 400));
            }

            const resultado = await ChamadaModel.assumirChamado(id_chamado, id_tecnico);

            if (resultado === "nao_encontrado") {
                return res.status(404).json(ChamadaView.erro("Chamado não encontrado.", 404));
            }

            if (resultado === "conflito") {
                return res.status(409).json(ChamadaView.erro("Chamado já assumido por outro técnico ou indisponível para atribuição.", 409));
            }

            return res.status(200).json(
                ChamadaView.sucesso("Chamado assumido com sucesso.", { id_chamado, id_tecnico }, 200)
            );
        } catch (erro) {
            return ChamadaController.tratarErro(res, erro);
        }
    }

    static async alterarPrioridade(req, res) {
        try {
            const id_chamado = parseInt(req.params.id, 10);
            const id_tecnico = parseInt(req.body.id_tecnico, 10);
            const { st_prioridade, ds_justificativa } = req.body;

            if (
                isNaN(id_chamado) || id_chamado <= 0 || isNaN(id_tecnico) || id_tecnico <= 0 || !st_prioridade ||!ds_justificativa) {
                return res.status(400).json(ChamadaView.erro("Preencha todos os campos obrigatórios.", 400));
            }

            const resultado = await ChamadaModel.alterarPrioridade(
                id_chamado,
                id_tecnico,
                st_prioridade,
                ds_justificativa
            );

            if (resultado === "nao_encontrado") {
                return res.status(404).json(ChamadaView.erro("Chamado não encontrado.", 404));
            }

            if (resultado === "sem_permissao") {
                return res.status(403).json(ChamadaView.erro("Apenas o técnico responsável pode alterar a prioridade.", 403));
            }
            
            return res.status(200).json(
                ChamadaView.sucesso(
                    "Prioridade alterada com sucesso.",
                    { id_chamado, id_tecnico, st_prioridade, ds_justificativa },
                    200
                )
            );
        } catch (erro) {
            return ChamadaController.tratarErro(res, erro);
        }
    }
}

module.exports = ChamadaController;
