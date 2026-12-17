const ChamadaView = require('.../views/ChamadaView');
const EventoModel = require('.../models/EventoModel');

class EventoController {
     static tratarErro(res, erro) {
        console.error(erro);
        return res.status(500).json(ChamadaView.erro("Erro interno do servidor.", 500));
    }
    static async listar(req, res) {
        try {
            if (!req.usuario) {
                return res.status(401).json(ChamadaView.erro("Faça login para continuar ", 401));
            }
            const { id_usuario, tp_perfil } = req.usuario;
            if (tp_perfil !== "cliente" && tp_perfil !== "tecnico") {
                return res.status(403).json(ChamadaView.erro("Perfil sem permissão", 403));
            }
            const id_chamado = Number(req.params.id);
            if (!Number.isInteger(id_chamado) || id_chamado <= 0) {
                return res.status(400).json(ChamadaView.erro("ID do chamado inválido", 400));
            }
            const chamado = await EventoModel.buscarChamado(id_chamado);
            const ehCliente = tp_perfil === "cliente";

           if (!chamado || (ehCliente && chamado.id_cliente !== Number(id_usuario))) {
                return res.status(404).json(ChamadaView.erro(`Registro ${id_chamado} não encontrado`, 404));
            }
            const eventos = await EventoModel.listarPorChamado(id_chamado, ehCliente);
            return res.status(200).json(ChamadaView.sucesso("Histórico listado com sucesso.", eventos, 200));
        } catch (erro) {
            return ChamadaController.tratarErro(res, erro);
        }
    }
}

module.exports = EventoController;