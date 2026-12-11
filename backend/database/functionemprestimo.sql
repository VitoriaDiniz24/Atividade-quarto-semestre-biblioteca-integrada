-- Active: 1795442799001@@localhost@5432@bookflow
CREATE OR REPLACE FUNCTION calcular_dias_atraso(
    p_emprestimo_id INTEGER
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_data_prevista DATE;
    v_data_devolucao DATE;
    v_status VARCHAR(20);
    v_dias_atraso INTEGER;
BEGIN
    -- BUSCA OS DADOS DO EMPRESTIMO
    SELECT data_prevista, data_devolucao, status
    INTO v_data_prevista, v_data_devolucao, v_status
    FROM emprestimos
    WHERE id = p_emprestimo_id;

    -- VERIFICA SE O EMPRESTIMO EXISTE
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Emprestimo nao encontrado.';
    END IF;

    -- CALCULA ATRASO PARA EMPRESTIMO JA DEVOLVIDO
    IF v_status = 'devolvido' THEN
        v_dias_atraso := GREATEST(
            COALESCE(v_data_devolucao, CURRENT_DATE) - v_data_prevista,
            0
        );
        RETURN v_dias_atraso;
    END IF;

    -- CALCULA ATRASO PARA EMPRESTIMO ATIVO
    v_dias_atraso := GREATEST(
        CURRENT_DATE - v_data_prevista,
        0
    );

    RETURN v_dias_atraso;
END;
$$;