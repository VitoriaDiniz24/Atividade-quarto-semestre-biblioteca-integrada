SELECT id, status, data_prevista
FROM emprestimos
ORDER BY id DESC
LIMIT 1;

UPDATE emprestimos
SET status = 'devolvido',
    data_devolucao = CURRENT_DATE
WHERE id = 1;

SELECT *
FROM auditoria_emprestimos
ORDER BY id DESC;