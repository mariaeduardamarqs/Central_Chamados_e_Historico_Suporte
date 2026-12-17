const crypto = require("crypto"); // já vem com o Node, não precisa instalar
const AuthView = require("../views/AuthView");

// Sessões guardadas na memória do servidor:
// token -> { id_usuario, tp_perfil, expiraEm }
// Se o servidor reiniciar, todos precisam fazer login de novo.
const sessoes = new Map();
const DURACAO_MS = 2 * 60 * 60 * 1000; // 2 horas

// Chamada pelo AuthController depois que o login deu certo
const criarSessao = (usuario) => {
    const token = crypto.randomUUID();
    sessoes.set(token, {
        id_usuario: usuario.id_usuario,
        tp_perfil: usuario.tp_perfil,
        expiraEm: Date.now() + DURACAO_MS
    });
    return token;
};

// A API só conversa em JSON se chegou corpo em POST, PUT, PATCH ou DELETE
// com outro Content-Type, responde 415 antes de chegar nos controllers.
const validarHeadersJson = (req, res, next) => {
    const metodosComCorpo = ["POST", "PUT", "PATCH", "DELETE"];
    if(!metodosComCorpo.includes(req.method)){
        return next();
    }

    // Requisição sem corpo / sem Content-Type

    const temCorpo = Number(req.headers["content-length"]) > 0 || req.headers["transfer-encoding"];
    if (!temCorpo){
        return next();
    }

    if(!req.is("application/json")){
        return res.status(415).json(AuthView.erro("Content-Type deve ser application/json.", 415));
    }
    next();
};

// Quem é você? Confere o token e preenche req.usuario = { id_usuario, tp_perfil }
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

    req.usuario = { id_usuario: sessao.id_usuario, tp_perfil: sessao.tp_perfil };
    next();
};

// Você pode entrar aqui? Confere o perfil do usuário autenticado.
// Uso: autorizar("tecnico")  ou  autorizar("cliente", "tecnico")
const autorizar = (...perfisPermitidos) => (req, res, next) => {
    if (!req.usuario || !perfisPermitidos.includes(req.usuario.tp_perfil)) {
        return res.status(403).json(AuthView.erro("Acesso proibido para o seu perfil.", 403));
    }
    next();
};

module.exports = { criarSessao, autenticar, autorizar, validarHeadersJson };
