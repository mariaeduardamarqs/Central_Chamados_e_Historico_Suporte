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

}

module.exports = ChamadaController