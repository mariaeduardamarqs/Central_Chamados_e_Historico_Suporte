const ChamadaView = require('../views/ChamadoView');
const ChamadaModel = require('../models/ChamadoModel');
const EventoController = require('./EventoController');

class ChamadaController {
    static async abrir (req, res) {
        const titulo = req.body.ds_titulo || req.body.descricao;
        const descricao = req.body.ds_categoria || req.body.descricao;
        const idEquipamento = req.body.id_equipamento || req.body.equipamento_id;
        const idCliente = req.usuario.id_usuario || req.usuario.id;

        if (!titulo || !descricao) {
            return res.status(400).json(ChamadaView.erro("Os campos devem ser preenchidos.", 400));
        }

        try {
            if (idEquipamento) {
                const equipamento = await ChamadaModel.buscarEquipamentoPorId(db, idEquipamento);
                if (!equipamento) {
                    return res.status(404).json(ChamadaView.erro("Equipamento não encontrado.", 404));
                }

                if (equipamento.id_cliente !== idCliente) {
                    return res.status(403).json(ChamadaView.erro("Este equipamento pertence a outra conta.", 403));
                }

                if (equipamento.ic_ativo === 0 || !equipamento.ic_ativo) {
                    return res.status(400).json(ChamadaView.erro("Não é possivel abrir chamado para equipamento desativado", 400));
                }
            }

            const novoChamadoId =await db.transacao(async function (conexao) {
                
                const idChamado = await ChamadaModel.criar(conexao, {
                    titulo: titulo,
                    descricao: descricao,
                    idEquipamento: idEquipamento,
                    idCliente: idCliente
                });

                await EventoController.registrarEvento(conexao, {
                    id_chamado: idChamado,
                    id_autor: idCliente,
                    tp_evento: 'abertura',
                    st_visibilidade: 'publico',
                    ds_registro: 'Chamado aberto pelo cliente',
                    ds_valor_anterior: null,
                    ds_valor_novo: 'aberto' 
                });
                return idChamado;
            });

            return res.status(201).json(ChamadaView.sucesso(`Chamado aberto com sucesso. ${novoChamadoId}`, 201));
        } catch (erro) {
            return ChamadaController.tratarErro(res, erro);
        }
    }
}

module.exports = ChamadaController;