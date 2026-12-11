function tratamentoErros(erro, req, res, next) {
    // 1. JSON malformado enviado no corpo da requisicao
    if (
        erro.type === 'entity.parse.failed' ||
        (erro instanceof SyntaxError && erro.status === 400 && 'body' in erro)
    ) {
        return res.status(400).json({
            erro: 'JSON malformado no corpo da requisicao.',
            mensagem: 'JSON malformado no corpo da requisicao.'
        });
    }

    // 2. Excecoes lancadas por procedures ou triggers do PostgreSQL (RAISE EXCEPTION)
    if (erro.parent && erro.parent.code === 'P0001') {
        return res.status(400).json({
            mensagem: erro.parent.message
        });
    }

    // 3. Tipo numerico invalido passado para coluna inteira no PostgreSQL
    if (erro.parent && erro.parent.code === '22P02') {
        return res.status(400).json({
            mensagem: 'ID invalido. Informe um numero inteiro positivo.'
        });
    }

    // 4. Violacao de chave estrangeira (ex.: excluir registro com vinculos)
    if (
        erro.name === 'SequelizeForeignKeyConstraintError' ||
        (erro.parent && erro.parent.code === '23503')
    ) {
        return res.status(409).json({
            mensagem: 'Nao e possivel excluir este registro pois existem outros dados vinculados a ele.'
        });
    }

    // 5. Violacao de unicidade (ex.: e-mail ou ISBN duplicado)
    if (
        erro.name === 'SequelizeUniqueConstraintError' ||
        (erro.parent && erro.parent.code === '23505')
    ) {
        return res.status(409).json({
            mensagem: 'Ja existe um registro cadastrado com esses dados.'
        });
    }

    // 6. Violacao de validacao do Sequelize ou CHECK constraint do PostgreSQL
    if (
        erro.name === 'SequelizeValidationError' ||
        (erro.parent && erro.parent.code === '23514')
    ) {
        const detalhe =
            erro.errors && erro.errors.length > 0
                ? erro.errors[0].message
                : 'Os dados informados violam uma regra de validacao.';

        return res.status(400).json({
            mensagem: detalhe
        });
    }

    // 7. Falha interna nao prevista
    console.error(erro);
    return res.status(500).json({
        erro: 'Erro interno do servidor.'
    });
}

tratamentoErros.tratamentoErros = tratamentoErros;
tratamentoErros.tratamentoerros = tratamentoErros;

module.exports = tratamentoErros;