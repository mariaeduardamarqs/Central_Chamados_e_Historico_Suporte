USE central_chamados_db;

-- Senha em texto plano para todos os usuários fictícios: "secret"
INSERT INTO tb_usuarios (id_usuario, nm_usuario, ds_email, ds_senha_hash, tp_perfil) VALUES
  (1, 'Ana Clara Silva', 'ana.silva@institutohorizonte.edu.br', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'cliente'),
  (2, 'Lucas Pereira', 'lucas.pereira@institutohorizonte.edu.br', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'cliente'),
  (3, 'Carlos Eduardo Santos', 'carlos.tecnico@institutohorizonte.edu.br', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'tecnico'),
  (4, 'Mariana Costa', 'mariana.tecnica@institutohorizonte.edu.br', '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', 'tecnico');

-- Equipamentos de tipos diferentes vinculados aos clientes
INSERT INTO tb_equipamentos (id_equipamento, cd_patrimonio, tp_equipamento, ds_equipamento, ds_localizacao, nm_fabricante, nm_modelo, nr_serie, id_cliente, ic_ativo) VALUES
  (1, 'PAT-1001', 'Impressora', 'Impressora multifuncional laser da secretaria', 'Bloco A - Secretaria', 'HP', 'LaserJet Pro M428fdw', 'BRBSN12345', 1, 1),
  (2, 'PAT-1002', 'Computador', 'Desktop estação de trabalho docente', 'Bloco B - Sala 12', 'Dell', 'OptiPlex 7090', 'DL9090XYZ', 1, 1),
  (3, 'PAT-1003', 'Projetor', 'Projetor multimídia fixo no teto', 'Bloco C - Auditório', 'Epson', 'PowerLite X49', 'EPX4998765', 2, 1),
  (4, 'PAT-1004', 'Notebook', 'Notebook antigo descontinuado do laboratório', 'Bloco B - Lab 02', 'Lenovo', 'ThinkPad T480', 'PF1T480XY', 2, 0),
  (5, 'PAT-1005', 'Notebook', 'Notebook da sala dos professores', 'Bloco A - Sala dos Professores', 'Dell', 'Latitude 5420', 'DL5420ABC', 1, 1);

-- Histórico cadastral e de desativação dos equipamentos
INSERT INTO tb_historico_equipamentos (id_equipamento, id_tecnico, tp_acao, ds_detalhes) VALUES
  (1, 3, 'cadastro', 'Cadastro inicial da impressora multifuncional da secretaria.'),
  (2, 3, 'cadastro', 'Cadastro inicial do desktop docente.'),
  (3, 4, 'cadastro', 'Cadastro inicial do projetor do auditório.'),
  (4, 4, 'cadastro', 'Cadastro inicial do notebook Lenovo ThinkPad T480.'),
  (4, 4, 'desativacao', 'Equipamento desativado por fim de vida útil e falha na placa-mãe.'),
  (5, 4, 'cadastro', 'Cadastro inicial do notebook da sala dos professores.');

-- Chamados iniciais, todos com cliente, equipamento e técnico
INSERT INTO tb_chamados (id_chamado, ds_titulo, ds_descricao, st_situacao, st_prioridade, id_cliente, id_equipamento, id_tecnico) VALUES
  (1, 'Sem acesso à rede Wi-Fi na sala dos professores', 'O notebook não conecta na rede Wi-Fi institucional desde o início da manhã.', 'Em atendimento', 'normal', 1, 5, 4),
  (2, 'Impressora atolando papel na bandeja principal', 'Ao imprimir mais de 5 páginas seguidas, o papel fica preso no rolete.', 'Em atendimento', 'alta', 1, 1, 3);

-- Histórico correspondente aos chamados iniciais
INSERT INTO tb_historico_chamados (id_chamado, id_autor, tp_evento, st_visibilidade, ds_registro, ds_valor_anterior, ds_valor_novo) VALUES
  (1, 1, 'abertura', 'publico', 'Chamado aberto pelo solicitante.', 'Nenhum', 'Aberto'),
  (1, 4, 'atribuicao', 'publico', 'Técnica Mariana Costa assumiu o atendimento.', 'Aberto', 'Em atendimento'),
  (2, 1, 'abertura', 'publico', 'Chamado aberto pelo solicitante.', 'Nenhum', 'Aberto'),
  (2, 3, 'atribuicao', 'publico', 'Técnico Carlos Eduardo Santos assumiu o atendimento.', 'Aberto', 'Em atendimento'),
  (2, 3, 'mudanca_prioridade', 'publico', 'Prioridade elevada pois a secretaria está sem impressão para matrículas.', 'normal', 'alta'),
  (2, 3, 'procedimento_interno', 'interno', 'Roletes inspecionados; desgaste identificado no tracionador.', 'Em atendimento', 'Em atendimento');