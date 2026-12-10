const crypto = require("crypto"); // já vem com o Node, não precisa instalar
const AuthView = require("../views/AuthView");

// Sessões guardadas na memória do servidor:
// token -> { id_usuario, ds_perfil, expiraEm }
// Se o servidor reiniciar, todos precisam fazer login de novo.
const sessoes = new Map();
const DURACAO_MS = 2 * 60 * 60 * 1000; // 2 horas

// Chamada pelo AuthController depois que o login deu certo
const criarSessao = (usuario) => {
    const token = crypto.randomUUID();
    sessoes.set(token, {
        id_usuario: usuario.id_usuario,
        ds_perfil: usuario.ds_perfil,
        expiraEm: Date.now() + DURACAO_MS
    });
    return token;
};

// Quem é você? Confere o token e preenche req.usuario = { id_usuario, ds_perfil }
const autenticar = (req, res, next) => {
    const authHeader = req.headers["authorization"] || "";
    const [tipo, token] = authHeader.split(" ");

    if (tipo !== "Bearer" || !token) {
        return res.status(401).json(AuthView.erro("Acesso negado: token ausente.", 401));
    }

    const sessao = sessoes.get(token);
    if (!sessao || sessao.expiraEm < Date.now()) {
        sessoes.delete(token);
        return res.status(401).json(AuthView.erro("Acesso negado: token inválido ou expirado.", 401));
    }

    req.usuario = { id_usuario: sessao.id_usuario, ds_perfil: sessao.ds_perfil };
    next();
};

// Você pode entrar aqui? Confere o perfil do usuário autenticado.
// Uso, autorizar("tecnico")  ou  autorizar("cliente", "tecnico")
const autorizar = (...perfisPermitidos) => (req, res, next) => {
    if (!req.usuario || !perfisPermitidos.includes(req.usuario.ds_perfil)) {
        return res.status(403).json(AuthView.erro("Acesso proibido para o seu perfil.", 403));
    }
    next();
};

module.exports = { criarSessao, autenticar, autorizar };
