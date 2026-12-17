require("dotenv").config();
const express = require("express");

const { validarHeadersJson } = require("./src/middlewares/SegurancaMiddleware");
const AuthRoutes = require("./src/routes/AuthRoutes");
const AndamentoRoutes = require("./src/routes/AndamentoRoutes");
const ChamadaRoutes = require("./src/routes/ChamadaRoutes");
const ChamadoClienteRoutes = require("./src/routes/ChamadoClienteRoutes");
const ChamadoTecnicoRoutes = require("./src/routes/ChamadoTecnicoRoutes");
const EquipamentoRoutes = require("./src/routes/EquipamentoRoutes");
const EventoRoutes = require("./src/routes/EventoRoutes");
const MensagemRoutes = require("./src/routes/MensagemRoutes");

const app = express();
const PORTA = process.env.PORT || 3000;

app.use(express.json());
    app.get("/", (req, res) => {
        return res.status(200).json({
        status: "Online",
        sistema: "Central de Chamados e Histórico de Suporte"
    });
});

app.use("/api", validarHeadersJson);
app.use("/api", AuthRoutes);
app.use("/api", AndamentoRoutes);
app.use("/api", ChamadaRoutes);
app.use("/api", ChamadoClienteRoutes);
app.use("/api", ChamadoTecnicoRoutes);
app.use("/api", EquipamentoRoutes);
app.use("/api", EventoRoutes);
app.use("/api", MensagemRoutes);

// Rota não encontrada
app.use((req, res) => {
    return res.status(404).json({
        erro: `Rota ${req.method} ${req.originalUrl} não encontrada.`
    });
});

// Tratamento de erros
app.use((erro, req, res, next) => {
    if (erro.type === "entity.parse.failed") {
        return res.status(400).json({
            erro: "JSON inválido no corpo da requisição."
        });
    }
    console.error(erro);
    return res.status(500).json({
        erro: "Erro interno do servidor."
    });
});

app.listen(PORTA, () => {
    console.log(`Servidor ativo em http://localhost:${PORTA}`);
});
