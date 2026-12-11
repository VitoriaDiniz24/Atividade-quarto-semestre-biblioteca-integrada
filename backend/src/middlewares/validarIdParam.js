function validarIdParam(req, res, next) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            mensagem: 'ID invalido. Informe um numero inteiro positivo.'
        });
    }

    next();
}

module.exports = validarIdParam;