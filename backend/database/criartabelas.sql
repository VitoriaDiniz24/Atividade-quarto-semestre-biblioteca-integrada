-- 1. TABELA DE USUARIOS
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    perfil VARCHAR(20) NOT NULL DEFAULT 'leitor',
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_perfil
        CHECK (perfil IN ('leitor', 'bibliotecario'))
);

-- 2. TABELA DE AUTORES
CREATE TABLE IF NOT EXISTS autores (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    nacionalidade VARCHAR(80),
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. TABELA DE LIVROS
CREATE TABLE IF NOT EXISTS livros (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    isbn VARCHAR(20) UNIQUE,
    ano_publicacao INTEGER,
    quantidade_total INTEGER NOT NULL DEFAULT 1,
    quantidade_disponivel INTEGER NOT NULL DEFAULT 1,
    autor_id INTEGER NOT NULL,
    
    CONSTRAINT fk_livro_autor
        FOREIGN KEY (autor_id)
        REFERENCES autores(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_quantidade
        CHECK (
            quantidade_total >= 0
            AND quantidade_disponivel >= 0
            AND quantidade_disponivel <= quantidade_total
        )
);

-- 4. TABELA DE EMPRESTIMOS
CREATE TABLE IF NOT EXISTS emprestimos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    livro_id INTEGER NOT NULL,
    data_emprestimo DATE DEFAULT CURRENT_DATE,
    data_prevista DATE NOT NULL,
    data_devolucao DATE,
    status VARCHAR(20) DEFAULT 'ativo',

    CONSTRAINT fk_emprestimo_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_emprestimo_livro
        FOREIGN KEY (livro_id)
        REFERENCES livros(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_status
        CHECK (status IN ('ativo', 'devolvido'))
);

-- 5. TABELA DE AUDITORIA
CREATE TABLE IF NOT EXISTS auditoria_emprestimos (
    id SERIAL PRIMARY KEY,
    emprestimo_id INTEGER NOT NULL,
    acao VARCHAR(50) NOT NULL,
    status_anterior VARCHAR(20),
    status_novo VARCHAR(20),
    data_evento TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_auditoria_emprestimo
        FOREIGN KEY (emprestimo_id)
        REFERENCES emprestimos(id)
        ON DELETE CASCADE
);
