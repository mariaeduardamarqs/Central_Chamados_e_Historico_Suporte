const ChamadaTecnicoView = require('../views/ChamadoTecnicoView');
const ChamadaTecnicoModel = require('../models/ChamadoTecnicoModel');

class ChamadaController {
    // PARTE 13 - Thaila - Resolucao e encerramento

     static async lerFiltros(req,res) {
     try {
      const id_chamada = parseInt(req.params.id, 10);
      if (isNaN(id_chamada) || id_chamada <= 0) {
        return res.status(500).json(ChamadaTecnicoView.erro("Flaha interna.", 500));
      }
      const chamada = await ChamadaTecnicoModel.buscarPorId(id_chamada);
      if (!chamada) {
        return res.status(404).json(ChamadaTecnicoView.erro(`Registro ${id_chamada} não encontrado.`, 404));
      }
      const retorno= await ChamadaTecnicoModel.buscarPorId(id_chamada);
      if(!retorno){
        return res.status(409).json(ChamadaTecnicoView.erro(`Reabrir ${id_chamada} mesmo tecnico.`,409));
      }
      // só o tecnico responsavel resolve
      if (chamada.id_tecnico !== req.usuario.id) {
        return res.status(403).json(ChamadaTecnicoView.erro("Só o técnico responsável pode resolver.", 403));
      }
      if (chamada.ds_situacao !== 'Em atendimento') {
        return res.status(400).json(ChamadaTecnicoView.erro("Chamado precisa estar Em atendimento.", 400));
      }
      if (!req.body.solucao) {
        return res.status(400).json(ChamadaTecnicoView.erro("Precisa informar a solução.", 400));
      }
      await ChamadaTecnicoModel.atualizarSituacao(id_chamada, 'Resolvido', req.body.solucao, null);
      return res.status(200).json(ChamadaTecnicoView.sucesso("Chamado resolvido.", chamada));
    } catch (erro) {
      return ChamadaController.tratarErro(res, erro);
    }
  }
  static async confirmar(req, res) {
    try {
      const id_chamada = parseInt(req.params.id, 10);
      if (isNaN(id_chamada) || id_chamada <= 0) {
        return res.status(500).json(ChamadaTecnicoView.erro("falha Inrterna.", 500));
      }
      const chamada = await ChamadaTecnicoModel.buscarPorId(id_chamada);
      if (!chamada) {
        return res.status(404).json(ChamadaTecnicoView.erro(`Registro ${id_chamada} não encontrado.`, 404));
        }
        const retorno= await ChamadaTecnicoModel.buscarPorId(id_chamada);
      if(!retorno){
        return res.status(409).json(ChamadaTecnicoView.erro(`Reabrir ${id_chamada} mesmo tecnico.`,409));
      }

      // só o dono confirma
      if (chamada.id_cliente !== req.usuario.id) {
        return res.status(403).json(ChamadaTecnicoView.erro("Só o dono pode confirmar.", 403));
      }
      if (chamada.ds_situacao !== 'Resolvido') {
        return res.status(400).json(ChamadaTecnicoView.erro("Só confirma se estiver Resolvido.", 400));
      }
      await ChamadaModel.atualizarSituacao(id_chamada, 'Encerrado', null, null);
      return res.status(200).json(ChamadaTecnicoView.sucesso("Chamado encerrado.", chamada));
    } catch (erro) {
      return ChamadaController.tratarErro(res, erro);
    }
  }
  static async reabrir(req, res) {
    try {
      const id_chamada = parseInt(req.params.id, 10);
      if (isNaN(id_chamada) || id_chamada <= 0) {
        return res.status(500).json(ChamadaTecnicoView.erro("Falha Interna.", 500));
      }
      const chamada = await ChamadaTecnicoModel.buscarPorId(id_chamada);
      if (!chamada) {
        return res.status(404).json(ChamadaTecnicoView.erro(`Registro ${id_chamada} não encontrado.`, 404));
      }
      const retorno= await ChamadaTecnicoModel.buscarPorId(id_chamada);
      if(!retorno){ 
      return res.status(409).json(ChamadaTecnicoView.erro(`Reabrir ${id_chamada} mesmo tecnico.`,409));
      }
      if (chamada.id_cliente !== req.usuario.id) {
        return res.status(403).json(ChamadaTecnicoView.erro("Só o dono pode reabrir.", 403));
      }
      if (chamada.ds_situacao !== 'Resolvido') {
        return res.status(400).json(ChamadaTecnicoView.erro("Só reabre se estiver Resolvido.", 400));
      }
      if (!req.body.justificativa) {
        return res.status(400).json(ChamadaTecnicoView.erro("Precisa da justificativa.", 400));
      }
      // volta pra Em atendimento, mas NÃO troca o id_tecnico
      await ChamadaTecnicoModel.atualizarSituacao(id_chamada, 'Em atendimento', null, req.body.justificativa);
      return res.status(200).json(ChamadaTecnicoView.sucesso("Reaberto para o mesmo técnico.", chamada));
    } catch (erro) {
      return ChamadaController.tratarErro(res, erro);
    }
  }
}
module.exports = ChamadaController;
