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
        const pagina = query.pagina !== undefined ? parseInt(query.pagina, 10) : 1;
        const porPagina = query.porPagina !== undefined ? parseInt(query.porPagina, 10) : 10;
        const { situacao, prioridade } = query;

        if (isNaN(pagina) || pagina < 1) {
            return { erro: "Parametro pagina invalido na url" };
        }
        if (isNaN(porPagina) || porPagina < 1 || porPagina > 50) {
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

    static async Listagem(res, filtros, mensagem) {

        const todos = await ChamadoTecnicoModel.listar(filtros);
        const total = todos.length;
        const dados =
         {
            pagina: filtros.pagina,
            porPagina: filtros.porPagina, total,
           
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
            return await ChamadoTecnicoController.Listagem(res, filtros, "Fila de chamados listada com sucesso.");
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
         
            filtros.idTecnico = req.usuario.id_usuario;
            return await ChamadoTecnicoController.Listagem(res, filtros, "Chamados do responsavel listados com sucesso.");
        } catch (erro) {
            return ChamadoTecnicoController.tratarErro(res, erro);
        }
    }

    // GET /api/tecnico/chamados/:id
    static async buscarDetalhes(req, res) {
        try {
            const id_chamado = parseInt(req.params.id, 10);
            if (isNaN(id_chamado) || id_chamado <= 0) {
                return res.status(400).json(chamadoTecnicoView.erro("Parametro id_chamado invalido na url", 400));
            }

            const chamado = await ChamadoTecnicoModel.buscarDetalhes(id_chamado);
            if (!chamado) {
                return res.status(404).json(chamadoTecnicoView.erro(`Chamado com id_chamado ${id_chamado} não encontrado`, 404));
            }

            const historico = await ChamadoTecnicoModel.listarHistorico(id_chamado);
            return res.status(200).json(chamadoTecnicoView.sucesso("Chamado localizado com sucesso.", { ...chamado, historico }, 200));
        } catch (erro) {
            return ChamadoTecnicoController.tratarErro(res, erro);
        }
    }
}
                
module.exports = ChamadoTecnicoController;