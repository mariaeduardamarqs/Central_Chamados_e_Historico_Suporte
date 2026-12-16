const ChamadaModel = require('../models/ChamadaModel');
const MensagemModel = require('../models/MensagemModel');

class ErroValidacao extends Error {}

class MensagemController {
    static tratarErro(res, erro) {
        if (erro instanceof ErroValidacao) {
            return res.status(400).json({ erro: erro.message });
        }

        console.error(erro.code || erro.message);
        return res.status(500).json({ erro: "Falha interna ao processar o andamento." });
    }

    static async lerIdChamado(req) {
        const valor = req.params.id;

        if (typeof valor !== 'string' || !/^\d+$/.test(valor)) {
            throw new ErroValidacao('ID do chamado inválido.');
        }

        const id_chamado = Number(valor);

        if (!Number(id_chamado) || id_chamado <= 0) {
            throw new ErroValidacao('ID do chamado inválido.');
        }

        return id_chamado;
    }

    static validarMensagem(body) {
        const conteudo = typeof body?.ds_registro === 'string'
        ? body.ds_registro
        : body?.mensagem;

        if (typeof conteudo !== 'string') {
            throw new ErroValidacao('Informe o conteúdo em ds_registro.');
        }

        const ds_registro = conteudo.trim();

        if (!ds_registro || ds_registro.length > 1000) {
            throw new ErroValidacao('A mensagem deve conter entre 1 e 1000 caracteres.');
        }

        return ds_registro;
    }

    static async autorizarChamado(req, res, tp_evento) {
        const usuario = req.usuario;

        if (!usuario || !usuario.id_usuario) {
            res.status(401).json({ erro: 'Faça login para continuar.'});
            return null;
        }

        if (usuario.tp_perfil !== 'cliente' && usuario.tp_perfil !== 'tecnico') {
            res.status(403).json({ erro: 'Perfil sem permissão.'});
            return null;
        }

        if (tp_evento === 'procedimento_interno' && usuario.tp_perfil !== 'tecnico') {
            res.status(403).json({
                erro: 'Somente tecnicos podem registrar procedimentos internos.'
            });
            return null;
        }

        const id_chamado = MensagemController.lerIdChamado(req);
        const chamado = await ChamadaModel.buscarPorId(id_chamado);

        if (!chamado) {
            res.status(404).json({ erro: `Chamado ${id_chamado} não encontrado.`});
            return null;
        }

        if (usuario.tp_perfil === 'cliente' && Number(chamado.id_cliente) !== Number(usuario.id_usuario)) {
            res.status(403).json({ erro: 'Você só pode acessar seu próprio chamado.'});
            return null;
        }

        return { id_chamado, usuario };
    }

    static async registrar(req, res, tp_evento) {
        try {
            const autorizado = await MensagemController.autorizarChamado(req, res, tp_evento);

            if (!autorizado) return;

            const ds_registro = MensagemController.validarMensagem(req.body);

            const id_registro = await MensagemModel.registrar({
                id_chamado: autorizado.id_chamado,
                id_autor: autorizado.usuario.id_usuario,
                tp_evento,
                ds_registro
            });

            return res.status(201).json({
                mensagem: tp_evento === 'mensagem_publica'
                ? 'Mensagem publica registrada com sucesso.'
                : 'Procedimento interno registrado com sucesso.',
                dados: {
                    id_historico_chamado,
                    tp_evento,
                    ds_registro
                }
            });
        } catch (erro) {
            return MensagemController.tratarErro(res, erro);
        }
    }
    static async registrarMensagemPublica(req, res) {
        return MensagemController.registrar(
            req, 
            res,
            'mensagem_publica'
        );
    }

    static async registrarProcedimentoInterno(req, res) {
        return MensagemController.registrar(req, res, 'mensagem_publica');   
    
    }

    static async listarPorChamado(req, res) {
        return MensagemController.registrar(
            req,
            res,
            'procedimento_interno'
        );
    }

    static async listarPorChamado(req, res) {
        try {
            const autorizado = await MensagemController.autorizarChamado(
                req,
                res,
                'mensagem_publica'
            );

            if (!autorizado) return;

            const somentePublicos = autorizado.usuario.tp_perfil === 'cliente';

            const mensagens = await MensagemModel.listarPorChamado(autorizado.id_chamado, somentePublicos);

            return res.status(200).json({
                mensagem: 'Mensagens listadas com sucesso.',
                dados: mensagens
            });
     } catch (erro) {
            return ChamadaController.tratarErro(res, erro);
        }
    }
}
module.exports = MensagemController