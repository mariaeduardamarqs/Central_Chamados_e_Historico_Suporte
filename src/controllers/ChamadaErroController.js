const ChamadoTecnicoView = require('../views/ChamadoTecnicoView');
const ChamadoTecnicoModel = require('../models/ChamadoTecnicoModel');

class ChamadaErroController {
    // PARTE 13 - Thaila - Resolucao e encerramento
  
  
    static tratarErro(res, erro) {
    console.error(erro);
    return res.status(500).json(ChamadoTecnicoView.erro("Falha interna no servidor.", 500));
    }

    static responderErro(res, status, mensagem){
      return res.status(status).json(ChamadoTecnicoView.erro(mensagem, status));
    }
    static async resolver(req,res) {
     try {
      const id_chamado = parseInt(req.params.id, 10);
      if (isNaN(id_chamado) || id_chamado <= 0) {
        return res.status(500).json(ChamadoTecnicoView.erro("Falha interna.", 500));
      }
      const chamada = await ChamadoTecnicoModel.buscarPorId(id_chamado);
      if (!chamada) {
        return res.status(404).json(ChamadoTecnicoView.erro(`Registro ${id_chamado} não encontrado.`, 404));
      }
      const retorno= await ChamadoTecnicoModel.buscarPorId(id_chamado);
      if(!retorno){
        return res.status(409).json(ChamadoTecnicoView.erro(`Reabrir ${id_chamado} mesmo tecnico.`,409));
      }
      // só o tecnico responsavel resolve
      if (chamada.id_tecnico !== req.usuario.id_usuario) {
        return res.status(403).json(ChamadoTecnicoView.erro("Só o técnico responsável pode resolver.", 403));
      }
      if (chamada.ds_situacao !== 'Em atendimento') {
        return res.status(400).json(ChamadoTecnicoView.erro("Chamado precisa estar Em atendimento.", 400));
      }
      const solucao= req.body?.solucao;
      if (solucao !== 'string' || !solucao.trim()) {
        return res.status(400).json(ChamadoTecnicoView.erro("Precisa informar a solução.", 400));
      }
      await ChamadoTecnicoModel.atualizarSituacao(id_chamado, 'Resolvido', solucao.trim(), null);
      return res.status(200).json(ChamadoTecnicoView.sucesso("Chamado resolvido.", chamada));
    } catch (erro) {
      return ChamadaErroController.tratarErro(res, erro);
    }
  }
  static async confirmar(req, res) {
    try {
      const id_chamado = parseInt(req.params.id, 10);
      if (isNaN(id_chamado) || id_chamado <= 0) {
        return res.status(500).json(ChamadoTecnicoView.erro("Falha Interna.", 500));
      }
      const chamada = await ChamadoTecnicoModel.buscarPorId(id_chamado);
      if (!chamada) {
        return res.status(404).json(ChamadoTecnicoView.erro(`Registro ${id_chamado} não encontrado.`, 404));
        }
        const retorno= await ChamadoTecnicoModel.buscarPorId(id_chamado);
      if(!retorno){
        return res.status(409).json(ChamadoTecnicoView.erro(`Reabrir ${id_chamado} mesmo tecnico.`,409));
      }

      // só o dono confirma
      if (chamada.id_cliente !== req.usuario.id_usuario) {
        return res.status(403).json(ChamadoTecnicoView.erro("Só o dono pode confirmar.", 403));
      }
      if (chamada.ds_situacao !== 'Resolvido') {
        return res.status(400).json(ChamadoTecnicoView.erro("Só confirma se estiver Resolvido.", 400));
      }
      await ChamadoTecnicoModel.atualizarSituacao(id_chamado, 'Encerrado', null, null);
      return res.status(200).json(ChamadoTecnicoView.sucesso("Chamado encerrado.", chamada));
    } catch (erro) {
      return ChamadaErroController.tratarErro(res, erro);
    }
  }
  static async reabrir(req, res) {
    try {
      const id_chamado = parseInt(req.params.id, 10);
      if (isNaN(id_chamado) || id_chamado <= 0) {
        return res.status(500).json(ChamadoTecnicoView.erro("Falha Interna.", 500));
      }
      const chamada = await ChamadoTecnicoModel.buscarPorId(id_chamado);
      if (!chamada) {
        return res.status(404).json(ChamadoTecnicoView.erro(`Registro ${id_chamado} não encontrado.`, 404));
      }
      const retorno= await ChamadoTecnicoModel.buscarPorId(id_chamado);
      if(!retorno){ 
      return res.status(409).json(ChamadoTecnicoView.erro(`Reabrir ${id_chamado} mesmo tecnico.`,409));
      }
      if (chamada.id_cliente !== req.usuario.id_usuario) {
        return res.status(403).json(ChamadoTecnicoView.erro("Só o dono pode reabrir.", 403));
      }
      if (chamada.ds_situacao !== 'Resolvido') {
        return res.status(400).json(ChamadoTecnicoView.erro("Só reabre se estiver Resolvido.", 400));
      }
      const justificativa= req.body?.justificativa;
      if (justificativa !== 'string'|| !justificativa.trim()) {
        return res.status(400).json(ChamadoTecnicoView.erro("Precisa da justificativa.", 400));
      }
      // volta pra Em atendimento, mas NÃO troca o id_tecnico
      await ChamadoTecnicoModel.atualizarSituacao(id_chamado, 'Em atendimento', null, justificativa.trim());
      return res.status(200).json(ChamadoTecnicoView.sucesso("Reaberto para o mesmo técnico.", chamada));
    } catch (erro) {
      return ChamadaErroController.tratarErro(res, erro);
    }
  }
}
module.exports = ChamadaErroController;