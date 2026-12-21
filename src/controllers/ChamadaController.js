const ChamadaView = require('../views/ChamadaView');
const ChamadaModel = require('../models/ChamadaModel');
const EventoController = require('./EventoController');
const EquipamentoView = require('../views/EquipamentoView')
const db = require('../config/db')

class ChamadaController {
    // quem for fazer tratar erro coloca aqui
    static tratarErro(res, erro){
        console.error(erro);
        return res.status(500).json(EquipamentoView.erro("Falha interna no servidor.", 500));
    }
    // NOTA IMPORTANTE, AS DUAS FUNÇÕES ABAIXO ACABARAM SENDO FEITAS ERRONEAMENTE POIS NÃO ERA A MINHA FUNÇÃO, ENTÃO PEÇO QUE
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
                return res.status(409).json(
                    ChamadaView.erro("Chamado já assumido por outro técnico ou indisponível para atribuição.", 409)
                );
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

            if (isNaN(id_chamado) || id_chamado <= 0 || isNaN(id_tecnico) || id_tecnico <= 0 ||!st_prioridade || !ds_justificativa
            ) { return res.status(400).json(ChamadaView.erro("Preencha todos os campos obrigatórios.", 400)); }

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
                return res.status(403).json(
                    ChamadaView.erro("Apenas o técnico responsável pode alterar a prioridade.", 403)
                );
            }

            return res.status(200).json(
                ChamadaView.sucesso("Prioridade alterada com sucesso.",{ id_chamado, id_tecnico, st_prioridade, ds_justificativa }, 200 ));
        } catch (erro) {
            return ChamadaController.tratarErro(res, erro);
        }
    }  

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
