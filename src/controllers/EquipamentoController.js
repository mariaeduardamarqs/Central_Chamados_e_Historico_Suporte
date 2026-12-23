const EquipamentoView = require("../views/EquipamentoView");
const EquipamentoModel = require("../models/EquipamentoModel");
const db = require("../config/db");

const OBRIGATORIOS = ['patrimonio', 'tipo', 'descricao', 'localizacao'];
const OPCIONAIS = ['fabricante', 'modelo', 'numero_serie'];
const EDITAVEIS = ['tipo', 'descricao', 'localizacao', 'fabricante', 'modelo', 'numero_serie'];
const TAMANHOS = { patrimonio: 50, tipo: 50, descricao: 255, localizacao: 100, fabricante: 100, modelo: 100, numero_serie: 100};
class EquipamentoController {
    static tratarErro(res, erro){
        console.error(erro);
        return res.status(500).json(EquipamentoView.erro("Falha interna no servidor.", 500));
    }

    static async listar(req, res) {
        try {
            const equipamentos = await EquipamentoModel.listarEquipamentosDoCliente(req.usuario.id_usuario);
            return res.status(200).json(EquipamentoView.sucesso("Listado com sucesso.", equipamentos, 200));
        } catch (erro) {
            return EquipamentoController.tratarErro(res, erro);
        }
    }

    static async buscarPorId(req, res) {
        try {
            const id_equipamento = Number(req.params.id, 10);
            if (!Number.isInteger(id_equipamento) || id_equipamento <= 0) {
                return res.status(400).json(EquipamentoView.erro("Parâmetro inválido.", 400));
            }

            const equipamento = await EquipamentoModel.buscarPorId(id_equipamento);
            if (!equipamento) {
                return res.status(404).json(EquipamentoView.erro("Equipamento não encontrado.", 404));
            }
            return res.status(200).json(EquipamentoView.sucesso("Registro localizado.", equipamento, 200));
        } catch (erro) {
            return EquipamentoController.tratarErro(res, erro);
        }
    }

    static async lerTexto(campo, valor, obrigatorio) {
        const vazio =
            valor === undefined ||
            valor === null ||
            (typeof valor === 'string' && valor.trim() === '');

        if (vazio) {
            if (obrigatorio) {
            return { erro: `O campo ${campo} é obrigatório.` };
            }
            return { valor: null };
        }

        if (typeof valor !== 'string') {
            return { erro: `O campo ${campo} deve ser um texto.` };
        }

        const texto = valor.trim();
        if (texto.length > TAMANHOS[campo]) {
            return { erro: `O campo ${campo} deve ter no máximo ${TAMANHOS[campo]} caracteres.` };
        }

        return { valor: texto };
    }

    static async idValido(valor) {
        const numero = Number(valor);
        return Number.isInteger(numero) && numero > 0;
    }

    static async cadastrar(req, res) {
        try {
            const dados = {};

            for (const campo of OBRIGATORIOS) {
            const resultado = await EquipamentoController.lerTexto(campo, req.body[campo], true);
            if (resultado.erro) {
                return res.status(400).json({ erro: resultado.erro });
            }
            dados[campo] = resultado.valor;
            }

            for (const campo of OPCIONAIS) {
                const resultado = await EquipamentoController.lerTexto(campo, req.body[campo], false);
                if (resultado.erro) {
                    return res.status(400).json({ erro: resultado.erro });
                }
                dados[campo] = resultado.valor;
            }

            if (!(await EquipamentoController.idValido(req.body.cliente_id))) {
                return res.status(400).json({ erro: 'O campo cliente_id é obrigatório e deve ser um número válido.' });
            }
            dados.cliente_id = Number(req.body.cliente_id);

            const existe = await EquipamentoModel.clienteExiste(dados.cliente_id);
            if (!existe) {
                return res.status(404).json({ erro: 'Cliente não encontrado.' });
            }

            const novoId = await EquipamentoModel.cadastrar(dados, req.usuario.id_usuario);
            const equipamento = await EquipamentoModel.buscarPorId(novoId);

            return res.status(201).json({ mensagem: 'Equipamento cadastrado com sucesso.', equipamento});
        } catch (erro) {
            if (erro.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ erro: 'Já existe um equipamento com esse patrimônio.' });
            }
            console.error(erro);
            return res.status(500).json({ erro: 'Erro interno do servidor.' });
        }
    }

    static async atualizar(req, res) {
        try {
            if (!(await EquipamentoController.idValido(req.params.id))) {
                return res.status(400).json({ erro: 'Identificador inválido.' });
            }
            const id = Number(req.params.id);

            const equipamento = await EquipamentoModel.buscarPorId(id);
            if (!equipamento) {
                return res.status(404).json({ erro: 'Equipamento não encontrado.' });
            }

            if (!equipamento.ativo) {
                return res.status(409).json({ erro: 'Equipamento desativado não pode ser alterado.' });
            }

            if (req.body.patrimonio !== undefined && String(req.body.patrimonio).trim() !== equipamento.patrimonio) {
                return res.status(400).json({ erro: 'O patrimônio não pode ser alterado.' });
            }
            if (req.body.cliente_id !== undefined && Number(req.body.cliente_id) !== equipamento.cliente_id) {
                return res.status(400).json({ erro: 'O cliente do equipamento não pode ser alterado.' });
            }
            const mudancas = [];
            for (const campo of EDITAVEIS) {
                if (req.body[campo] === undefined) {
                    continue; 
                }

                const obrigatorio = OBRIGATORIOS.includes(campo);
                const resultado = await EquipamentoController.lerTexto(campo, req.body[campo], obrigatorio);
                if (resultado.erro) {
                    return res.status(400).json({ erro: resultado.erro });
                }

                if (resultado.valor !== equipamento[campo]) {
                    mudancas.push({ campo: campo, anterior: equipamento[campo], novo: resultado.valor });
                }
            }

            if (mudancas.length === 0) {
                return res.status(200).json({ mensagem: 'Nenhuma alteração foi feita.', equipamento });
            }

            const atualizou = await EquipamentoModel.atualizar(id, mudancas, req.usuario.id_usuario);
            if (!atualizou) {
                return res.status(409).json({ erro: 'Equipamento desativado não pode ser alterado.' });
            }

            const equipamentoNovo = await EquipamentoModel.buscarPorId(id);
            return res.status(200).json({ mensagem: 'Equipamento atualizado com sucesso.', equipamento: equipamentoNovo });
        } catch (erro) {
            console.error(erro);
            return res.status(500).json({ erro: 'Erro interno do servidor.' });
        }
    }

    static async desativar(req, res) {
        try {
            if (!(await EquipamentoController.idValido(req.params.id))) {
                return res.status(400).json({ erro: 'Identificador inválido.' });
            }
            const id = Number(req.params.id);

            const equipamento = await EquipamentoModel.buscarPorId(id);
            if (!equipamento) {
                return res.status(404).json({ erro: 'Equipamento não encontrado.' });
            }

            const desativou = await EquipamentoModel.desativar(id, req.usuario.id_usuario);
            if (!desativou) {
                return res.status(409).json({ erro: 'Equipamento já está desativado.' });
            }

            return res.status(200).json({ mensagem: 'Equipamento desativado com sucesso. O histórico foi preservado.' });
        } catch (erro) {
            console.error(erro);
            return res.status(500).json({ erro: 'Erro interno do servidor.' });
        }
    }

    static async buscarHistorico(req, res) {
        try {
            const { cd_patrimonio } = req.params;
            const [equipamentos] = await db.query('SELECT * FROM tb_equipamentos WHERE cd_patrimonio = ?', [cd_patrimonio]);
            if (equipamentos.length === 0) {
                return res.status(404).json({ erro: "Equipamento não encontrado" });
            }
            const equipamento = equipamentos[0];

            // Histórico do equipamento 
            const [historico] = await db.query(
            `SELECT 
                h.id_historico_equipamento,
                h.tp_acao,
                h.ds_detalhes,
                h.dt_criacao,
                h.id_tecnico,
                u.nm_usuario AS nm_tecnico
            FROM tb_historico_equipamentos h
            LEFT JOIN tb_usuarios u ON h.id_tecnico = u.id_usuario
            WHERE h.id_equipamento = ?
            ORDER BY h.dt_criacao DESC`,
            [equipamento.id_equipamento]
            );


            // Chamados desse equipamento também
            const [chamados] = await db.query(
            'SELECT * FROM tb_chamados WHERE id_equipamento = ? ORDER BY dt_criacao DESC',
            [equipamento.id_equipamento]
            );


            return res.json({
            equipamento: equipamento,
            historico: historico,
            chamados: chamados
            });

        } catch (erro) {
            console.log("ERRO DE VERDADE:", erro);
            return res.status(500).json({ erro: "Erro ao buscar histórico do equipamento" });
        }
    }
}

module.exports = EquipamentoController;