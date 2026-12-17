const chamadoTecnicoView = require("../views/ChamadoTecnicoView");
const ChamadoTecnicoModel = require("../models/ChamadoTecnicoModel");

const SITUACOES = ["Aberto", "Em atendimento", "Aguardando cliente", "Resolvido", "Encerrado"];
const PRIORIDADES = ["normal", "alta", "urgente"];

class ChamadoTecnicoController {

    static tratarErro(res, erro) {
        console.error(erro);
        return res.status(500).json(chamadoTecnicoView.erro("Falha interna no servidor.", 500));
    }

    static lerFiltros(query) {
        const pagina = query.pagina !== undefined ? Number(query.pagina) : 1;
        const porPagina = query.porPagina !== undefined ? Number(query.porPagina) : 10;
        const { situacao, prioridade } = query;

        if (!Number.isInteger(pagina) || pagina < 1) {
            return { erro: "Parametro pagina invalido na url" };
        }
        if (!Number.isInteger(porPagina) || porPagina < 1 || porPagina > 50) {
            return { erro: "Parametro porPagina invalido (use de 1 a 50)" };
        }
        if (situacao && !SITUACOES.includes(situacao)) {
            return { erro: `Situacao invalida. Valores aceitos: ${SITUACOES.join(", ")}` };
        }
        if (prioridade && !PRIORIDADES.includes(prioridade)) {
            return { erro: `Prioridade invalida. Valores aceitos: ${PRIORIDADES.join(", ")}` };
        }

        return { pagina, porPagina, situacao, prioridade };
    }

    static async listagem(res, filtros, mensagem) {
        const todos = await ChamadoTecnicoModel.listagemTecnica(filtros);
        const inicio = (filtros.pagina - 1) * filtros.porPagina;
        const dados = {
            pagina: filtros.pagina,
            porPagina: filtros.porPagina,
            total: todos.length,
            itens: todos.slice(inicio, inicio + filtros.porPagina)
        };
        return res.status(200).json(chamadoTecnicoView.sucesso(mensagem, dados, 200));
    }

    // GET /api/tecnico/chamados
    static async listarFila(req, res) {
        try {
            const filtros = ChamadoTecnicoController.lerFiltros(req.query);
            if (filtros.erro) {
                return res.status(400).json(chamadoTecnicoView.erro(filtros.erro, 400));
            }
            return await ChamadoTecnicoController.listagem(res, filtros, "Fila de chamados listada com sucesso.");
        } catch (erro) {
            return ChamadoTecnicoController.tratarErro(res, erro);
        }
    }

    // GET /api/tecnico/chamados/meus
    static async listarMeus(req, res) {
        try {
            const filtros = ChamadoTecnicoController.lerFiltros(req.query);
            if (filtros.erro) {
                return res.status(400).json(chamadoTecnicoView.erro(filtros.erro, 400));
            }

            if (!req.usuario?.id_usuario) {
                return res.status(401).json(chamadoTecnicoView.erro("Usuário não autenticado.", 401));
            }

            filtros.idTecnico = req.usuario.id_usuario;
            return await ChamadoTecnicoController.listagem(res, filtros, "Chamados do responsavel listados com sucesso.");
        } catch (erro) {
            return ChamadoTecnicoController.tratarErro(res, erro);
        }
    }

    // GET /api/tecnico/chamados/:id
    static async buscarDetalhes(req, res) {
        try {
            const id_chamado = Number(req.params.id);
            if (!Number.isInteger(id_chamado) || id_chamado <= 0) {
                return res.status(400).json(chamadoTecnicoView.erro("Parametro id invalido na url", 400));
            }

            const chamado = await ChamadoTecnicoModel.buscarDetalhes(id_chamado);
            if (!chamado) {
                return res.status(404).json(chamadoTecnicoView.erro(`Chamado com id ${id_chamado} não encontrado`, 404));
            }

            const historico = await ChamadoTecnicoModel.listarHistorico(id_chamado);
            return res.status(200).json(chamadoTecnicoView.sucesso("Chamado localizado com sucesso.", { ...chamado, historico }, 200));
        } catch (erro) {
            return ChamadoTecnicoController.tratarErro(res, erro);
        }
    }
}

module.exports = ChamadoTecnicoController;