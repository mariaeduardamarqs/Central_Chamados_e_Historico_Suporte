DROP DATABASE IF EXISTS central_chamados_db;
CREATE DATABASE central_chamados_db;

USE central_chamados_db;

-- 1. Usuários (Clientes e Técnicos)
CREATE TABLE tb_usuarios (
  id_usuario INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nm_usuario VARCHAR(120) NOT NULL,
  ds_email VARCHAR(150) NOT NULL,
  ds_senha_hash VARCHAR(255) NOT NULL,
  tp_perfil ENUM('cliente', 'tecnico') NOT NULL,
  dt_criacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  dt_atualizacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_usuarios_email UNIQUE (ds_email)
) ENGINE=InnoDB;

-- 2. Equipamentos vinculados aos clientes
CREATE TABLE tb_equipamentos (
  id_equipamento INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cd_patrimonio VARCHAR(50) NOT NULL,
  tp_equipamento VARCHAR(60) NOT NULL,
  ds_equipamento VARCHAR(255) NOT NULL,
  ds_localizacao VARCHAR(120) NOT NULL,
  nm_fabricante VARCHAR(80) NULL,
  nm_modelo VARCHAR(80) NULL,
  nr_serie VARCHAR(80) NULL,
  id_cliente INT UNSIGNED NOT NULL,
  ic_ativo TINYINT NOT NULL DEFAULT 1,
  dt_criacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  dt_atualizacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_equipamentos_patrimonio UNIQUE (cd_patrimonio),
  CONSTRAINT fk_equipamentos_cliente FOREIGN KEY (id_cliente)
    REFERENCES tb_usuarios(id_usuario)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  INDEX idx_equipamentos_cliente_ativo (id_cliente, ic_ativo)
) ENGINE=InnoDB;

-- 3. Histórico cadastral e de desativação de equipamentos
CREATE TABLE tb_historico_equipamentos (
  id_historico_equipamento INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_equipamento INT UNSIGNED NOT NULL,
  id_tecnico INT UNSIGNED NOT NULL,
  tp_acao ENUM('cadastro', 'atualizacao', 'desativacao', 'reativacao') NOT NULL,
  ds_detalhes TEXT NOT NULL,
  dt_criacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_hist_equip_equipamento FOREIGN KEY (id_equipamento)
    REFERENCES tb_equipamentos(id_equipamento)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT fk_hist_equip_tecnico FOREIGN KEY (id_tecnico)
    REFERENCES tb_usuarios(id_usuario)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  INDEX idx_hist_equip_equipamento (id_equipamento, dt_criacao)
) ENGINE=InnoDB;

-- 4. Chamados de suporte
CREATE TABLE tb_chamados (
  id_chamado INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ds_titulo VARCHAR(150) NOT NULL,
  ds_descricao TEXT NOT NULL,
  st_situacao ENUM(
    'Aberto',
    'Em atendimento',
    'Aguardando cliente',
    'Resolvido',
    'Encerrado'
  ) NOT NULL DEFAULT 'Aberto',
  st_prioridade ENUM('normal', 'alta', 'urgente') NOT NULL DEFAULT 'normal',
  id_cliente INT UNSIGNED NOT NULL,
  id_equipamento INT UNSIGNED NULL,
  id_tecnico INT UNSIGNED NULL,
  dt_criacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  dt_atualizacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_chamados_cliente FOREIGN KEY (id_cliente)
    REFERENCES tb_usuarios(id_usuario)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT fk_chamados_equipamento FOREIGN KEY (id_equipamento)
    REFERENCES tb_equipamentos(id_equipamento)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT fk_chamados_tecnico FOREIGN KEY (id_tecnico)
    REFERENCES tb_usuarios(id_usuario)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  INDEX idx_chamados_situacao_prioridade (st_situacao, st_prioridade),
  INDEX idx_chamados_cliente (id_cliente),
  INDEX idx_chamados_tecnico (id_tecnico),
  INDEX idx_chamados_equipamento (id_equipamento)
) ENGINE=InnoDB;

-- 5. Linha do tempo / Histórico unificado de eventos do chamado
CREATE TABLE tb_historico_chamados (
  id_historico_chamado INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  id_chamado INT UNSIGNED NOT NULL,
  id_autor INT UNSIGNED NOT NULL,
  tp_evento ENUM(
    'abertura',
    'atribuicao',
    'mudanca_prioridade',
    'mensagem_publica',
    'procedimento_interno',
    'pedido_informacao',
    'resposta_informacao',
    'resolucao',
    'reabertura',
    'encerramento'
  ) NOT NULL,
  st_visibilidade ENUM('publico', 'interno') NOT NULL DEFAULT 'publico',
  ds_registro TEXT NOT NULL,
  ds_valor_anterior VARCHAR(50) NULL,
  ds_valor_novo VARCHAR(50) NULL,
  dt_criacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_hist_chamado_chamado FOREIGN KEY (id_chamado)
    REFERENCES tb_chamados(id_chamado)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT fk_hist_chamado_autor FOREIGN KEY (id_autor)
    REFERENCES tb_usuarios(id_usuario)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  INDEX idx_hist_chamado_consulta (id_chamado, st_visibilidade, dt_criacao)
) ENGINE=InnoDB;