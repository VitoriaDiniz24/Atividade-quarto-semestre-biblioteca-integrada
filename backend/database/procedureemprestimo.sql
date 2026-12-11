CREATE OR REPLACE PROCEDURE realizar_emprestimo(
    p_usuario_id INTEGER,
    p_livro_id INTEGER,
    p_dias_prazo INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_quantidade INTEGER;
    v_emprestimo_id INTEGER;
BEGIN
    -- VERIFICA SE O PRAZO INFORMADO E VALIDO
    IF p_dias_prazo <= 0 THEN
        RAISE EXCEPTION 'O prazo do emprestimo deve ser maior que zero.';
    END IF;

    -- VERIFICA SE O USUARIO EXISTE
    IF NOT EXISTS (
        SELECT 1 FROM usuarios
        WHERE id = p_usuario_id
    ) THEN
        RAISE EXCEPTION 'Usuario nao encontrado.';
    END IF;

    -- IMPEDE EMPRESTIMO DUPLICADO DO MESMO LIVRO ATIVO PARA O MESMO USUARIO
    IF EXISTS (
        SELECT 1 FROM emprestimos
        WHERE usuario_id = p_usuario_id
          AND livro_id = p_livro_id
          AND status = 'ativo'
    ) THEN
        RAISE EXCEPTION 'Este usuario ja possui um emprestimo ativo deste livro.';
    END IF;

    -- IMPEDE MAIS DE 3 EMPRESTIMOS ATIVOS SIMULTANEOS POR USUARIO
    IF (
        SELECT COUNT(*) FROM emprestimos
        WHERE usuario_id = p_usuario_id
          AND status = 'ativo'
    ) >= 3 THEN
        RAISE EXCEPTION 'Limite maximo de 3 emprestimos ativos por usuario atingido.';
    END IF;

    -- VERIFICA A DISPONIBILIDADE DO LIVRO COM BLOQUEIO DE CONCORRENCIA
    SELECT quantidade_disponivel
    INTO v_quantidade
    FROM livros
    WHERE id = p_livro_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Livro nao encontrado.';
    END IF;

    IF v_quantidade <= 0 THEN
        RAISE EXCEPTION 'Nao ha exemplares disponiveis para emprestimo.';
    END IF;

    -- REGISTRA O NOVO EMPRESTIMO
    INSERT INTO emprestimos (
        usuario_id,
        livro_id,
        data_emprestimo,
        data_prevista,
        status
    )
    VALUES (
        p_usuario_id,
        p_livro_id,
        CURRENT_DATE,
        CURRENT_DATE + p_dias_prazo,
        'ativo'
    )
    RETURNING id INTO v_emprestimo_id;

    -- ATUALIZA O ESTOQUE DISPONIVEL
    UPDATE livros
    SET quantidade_disponivel = quantidade_disponivel - 1
    WHERE id = p_livro_id;

    -- REGISTRA A AUDITORIA DA CRIACAO
    INSERT INTO auditoria_emprestimos (
        emprestimo_id,
        acao,
        status_anterior,
        status_novo
    )
    VALUES (
        v_emprestimo_id,
        'CRIACAO DE EMPRESTIMO',
        NULL,
        'ativo'
    );
END;
$$;