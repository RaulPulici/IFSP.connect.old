CREATE DATABASE IF NOT EXISTS ifsp_connect
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE ifsp_connect;

CREATE TABLE IF NOT EXISTS cursos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    sigla VARCHAR(10) NOT NULL UNIQUE,
    nome VARCHAR(150) NOT NULL,
    carga_horaria VARCHAR(50) NOT NULL,
    modalidade VARCHAR(50) NOT NULL,
    turno VARCHAR(100) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS interesses (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nome_usuario VARCHAR(50) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ultimo_login TIMESTAMP NULL DEFAULT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cadastros (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(180) NOT NULL,
    idade TINYINT UNSIGNED NULL,
    data_interesse DATE NULL,
    curso_id INT UNSIGNED NULL,
    turno VARCHAR(20) NULL,
    sugestao TEXT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cadastros_curso
        FOREIGN KEY (curso_id) REFERENCES cursos(id)
        ON UPDATE CASCADE
        ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cadastro_interesses (
    cadastro_id INT UNSIGNED NOT NULL,
    interesse_id INT UNSIGNED NOT NULL,
    PRIMARY KEY (cadastro_id, interesse_id),
    CONSTRAINT fk_cadastro_interesses_cadastro
        FOREIGN KEY (cadastro_id) REFERENCES cadastros(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_cadastro_interesses_interesse
        FOREIGN KEY (interesse_id) REFERENCES interesses(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE
) ENGINE=InnoDB;

INSERT INTO cursos (sigla, nome, carga_horaria, modalidade, turno) VALUES
    ('ECO', 'Engenharia da Computação', '5 anos', 'Presencial', 'Vespertino'),
    ('ECA', 'Engenharia de Controle e Automação', '5 anos', 'Presencial', 'Vespertino'),
    ('MAT', 'Licenciatura em Matemática', '3 anos', 'Presencial', 'Noturno'),
    ('ADS', 'Análise e Desenvolvimento de Sistemas', '3 anos', 'Presencial', 'Vespertino e Matutino')
ON DUPLICATE KEY UPDATE
    nome = VALUES(nome),
    carga_horaria = VALUES(carga_horaria),
    modalidade = VALUES(modalidade),
    turno = VALUES(turno);

INSERT INTO interesses (nome) VALUES ('HTML'), ('CSS'), ('JavaScript')
ON DUPLICATE KEY UPDATE nome = VALUES(nome);
