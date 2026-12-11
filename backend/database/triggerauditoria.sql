-- 1. FUNCAO E TRIGGER EXCLUSIVAS DE AUDITORIA
CREATE OR REPLACE FUNCTION registrar_auditoria_emprestimo()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO auditoria_emprestimos (
        emprestimo_id,
        acao,
        status_anterior,
        status_novo
    )
    VALUES (
        NEW.id,
        'ALTERACAO DE STATUS',
        OLD.status,
        NEW.status
    );

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_auditoria_emprestimo ON emprestimos;

CREATE TRIGGER trigger_auditoria_emprestimo
AFTER UPDATE OF status ON emprestimos
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION registrar_auditoria_emprestimo();

-- 2. FUNCAO E TRIGGER EXCLUSIVAS DE ESTOQUE (DEVOLUCAO E REABERTURA)
CREATE OR REPLACE FUNCTION atualizar_estoque_emprestimo()
RETURNS TRIGGER AS $$
DECLARE
    v_disponivel INTEGER;
BEGIN
    IF OLD.status = 'ativo' AND NEW.status = 'devolvido' THEN
        UPDATE livros
        SET quantidade_disponivel = quantidade_disponivel + 1
        WHERE id = NEW.livro_id;
    ELSIF OLD.status = 'devolvido' AND NEW.status = 'ativo' THEN
        SELECT quantidade_disponivel
        INTO v_disponivel
        FROM livros
        WHERE id = NEW.livro_id
        FOR UPDATE;

        IF v_disponivel <= 0 THEN
            RAISE EXCEPTION 'Nao ha exemplares disponiveis para reabrir este emprestimo.';
        END IF;

        UPDATE livros
        SET quantidade_disponivel = quantidade_disponivel - 1
        WHERE id = NEW.livro_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_estoque_emprestimo ON emprestimos;

CREATE TRIGGER trigger_estoque_emprestimo
BEFORE UPDATE OF status ON emprestimos
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION atualizar_estoque_emprestimo();