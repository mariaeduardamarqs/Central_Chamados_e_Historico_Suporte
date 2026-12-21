const ChamadaModel = require("../models/ChamadaModel");
const MensagemModel = require("../models/MensagemModel");
const ChamadoTecnicoView = require("../views/ChamadoTecnicoView");
class MensagemController {
  static tratarErro(res, erro) {
    console.error(erro);
    return res
      .status(500)
      .json(ChamadoTecnicoView.erro("Erro interno do servidor.", 500));
  }
  static async autorizarChamado(req, res, tp_evento) {
    const id_chamado = Number(req.params.id);
    if (!Number.isInteger(id_chamado) || id_chamado <= 0) {
      res
        .status(400)
        .json(ChamadoTecnicoView.erro("ID do chamado inválido.", 400));
      return null;
    }
    const usuario = req.usuario;
    if (
      tp_evento === "procedimento_interno" &&
      usuario.tp_perfil !== "tecnico"
    ) {
      res
        .status(403)
        .json(
          ChamadoTecnicoView.erro(
            "Somente técnicos podem registrar procedimentos internos.",
            403,
          ),
        );
      return null;
    }
    const chamado = await ChamadaModel.buscarPorId(id_chamado);
    if (!chamado) {
      res
        .status(404)
        .json(ChamadoTecnicoView.erro("Chamado não encontrado.", 404));
      return null;
    }
    if (
      usuario.tp_perfil === "cliente" &&
      Number(chamado.id_cliente) !== Number(usuario.id_usuario)
    ) {
      res
        .status(404)
        .json(ChamadoTecnicoView.erro("Chamado não encontrado.", 404));
      return null;
    }
    if (
      tp_evento === "procedimento_interno" &&
      Number(chamado.id_tecnico) !== Number(usuario.id_usuario)
    ) {
      res
        .status(403)
        .json(
          ChamadoTecnicoView.erro(
            "Somente o técnico responsável pode registrar o procedimento.",
            403,
          ),
        );
      return null;
    }
    return {
      id_chamado,
      usuario,
    };
  }
  static async registrar(req, res, tp_evento) {
    try {
      const autorizado = await MensagemController.autorizarChamado(
        req,
        res,
        tp_evento,
      );
      if (!autorizado) return;
      const ds_registro = req.body?.ds_registro;
      if (
        typeof ds_registro !== "string" ||
        !ds_registro.trim() ||
        ds_registro.trim().length > 1000
      ) {
        return res
          .status(400)
          .json(
            ChamadoTecnicoView.erro(
              "Informe uma mensagem válida de até 1000 caracteres.",
              400,
            ),
          );
      }
      const id_historico_chamado = await MensagemModel.registrar({
        id_chamado: autorizado.id_chamado,
        id_autor: autorizado.usuario.id_usuario,
        tp_evento,
        ds_registro: ds_registro.trim(),
      });
      return res.status(201).json(
        ChamadoTecnicoView.sucesso(
          "Registro realizado com sucesso.",
          {
            id_historico_chamado,
            tp_evento,
          },
          201,
        ),
      );
    } catch (erro) {
      return MensagemController.tratarErro(res, erro);
    }
  }
  static async registrarMensagemPublica(req, res) {
    return MensagemController.registrar(req, res, "mensagem_publica");
  }
  static async registrarProcedimentoInterno(req, res) {
    return MensagemController.registrar(req, res, "procedimento_interno");
  }
  static async listarPorChamado(req, res) {
    try {
      const autorizado = await MensagemController.autorizarChamado(
        req,
        res,
        "mensagem_publica",
      );
      if (!autorizado) return;
      const somentePublicos = autorizado.usuario.tp_perfil === "cliente";
      const mensagens = await MensagemModel.listarPorChamado(
        autorizado.id_chamado,
        somentePublicos,
      );
      return res
        .status(200)
        .json(
          ChamadoTecnicoView.sucesso(
            "Mensagens listadas com sucesso.",
            mensagens,
            200,
          ),
        );
    } catch (erro) {
      return MensagemController.tratarErro(res, erro);
    }
  }
}
module.exports = MensagemController;
