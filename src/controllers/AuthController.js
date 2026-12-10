const UsuarioModel = require("../models/UsuarioModel");
const AuthView = require("../views/AuthView");
const { criarSessao } = require("../middlewares/SegurancaMiddleware");

class AuthController {
    static tratarErro(res, erro) {
        console.error(erro); // detalhe fica só no log do servidor
        return res.status(500).json(AuthView.erro("Falha interna no servidor.", 500));
    }

    static async login(req, res) {
        try {
            const { ds_email, ds_senha } = req.body || {};

            if (typeof ds_email !== "string" || typeof ds_senha !== "string" || !ds_email.trim() || !ds_senha) {
                return res.status(400).json(AuthView.erro("Os campos ds_email e ds_senha são obrigatórios.", 400));
            }
            if (ds_email.length > 120 || ds_senha.length > 72) {
                return res.status(422).json(AuthView.erro("ds_email ou ds_senha fora do tamanho permitido.", 422));
            }

            const usuario = await UsuarioModel.buscarPorEmail(ds_email.trim().toLowerCase());

            // Mesma mensagem para e-mail inexistente e senha errada
            if (!usuario || usuario.ds_senha !== ds_senha) {
                return res.status(401).json(AuthView.erro("Credenciais inválidas.", 401));
            }

            const token = criarSessao(usuario);

            return res.status(200).json(AuthView.sucesso("Login realizado com sucesso.", {
                token: token,
                usuario: { id_usuario: usuario.id_usuario, nm_usuario: usuario.nm_usuario, ds_perfil: usuario.ds_perfil }
            }, 200));
        } catch (erro) {
            return AuthController.tratarErro(res, erro);
        }
    }

    // Quem sou eu: útil para testar o token no Postman
    static async perfil(req, res) {
        try {
            const usuario = await UsuarioModel.buscarPorId(req.usuario.id_usuario);
            if (!usuario) {
                return res.status(401).json(AuthView.erro("Usuário não encontrado.", 401));
            }
            return res.status(200).json(AuthView.sucesso("Usuário autenticado.", usuario, 200));
        } catch (erro) {
            return AuthController.tratarErro(res, erro);
        }
    }
}

module.exports = AuthController;
