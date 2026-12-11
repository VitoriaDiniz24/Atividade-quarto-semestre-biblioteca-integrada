function logger(req, res, next) {

    const inicio = Date.now();

    res.on('finish', () => {

        const tempoResposta = Date.now() - inicio;

        console.log({
            metodo: req.method,
            url: req.originalUrl,
            status: res.statusCode,
            tempo: tempoResposta + 'ms'
        });

    });

    next();
}

module.exports = logger;
