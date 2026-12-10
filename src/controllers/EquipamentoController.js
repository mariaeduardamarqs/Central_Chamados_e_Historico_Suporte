const EquipamentoView = require("../views/EquipamentoView");
const EquipamentoModel = require("../models/EquipamentoModel");

class EquipamentoController {
    static tratarErro(res, erro){
        console.error(erro);
        return res.status(500).json(EquipamentoView.erro("Falha interna no servidor.", 500));
    }

    static async listar(req, res) {
        try {
            const equipamentos = await EquipamentoModel.listarEquipamentosDoCliente(req.usuario.id_usuario);
            return res.status(200).json(EquipamentoView.sucesso("Listado com sucesso.", equipamentos, 200));
        } catch (erro) {
            return EquipamentoController.tratarErro(res, erro);
        }
    }

    static async buscarPorId(req, res) {
        try {
            const id_equipamento = Number(req.params.id, 10);
            if (!Number.isInteger(id_equipamento) || id_equipamento <= 0) {
                return res.status(400).json(EquipamentoView.erro("Parâmetro inválido.", 400));
            }

            const equipamento = await EquipamentoModel.buscarPorId(id_equipamento);
            if (!equipamento) {
                return res.status(404).json(EquipamentoView.erro("Equipamento não encontrado.", 404));
            }
            return res.status(200).json(EquipamentoView.sucesso("Registro localizado.", equipamento, 200));
        } catch (erro) {
            return EquipamentoController.tratarErro(res, erro);
        }
    }
}

module.exports = EquipamentoController;