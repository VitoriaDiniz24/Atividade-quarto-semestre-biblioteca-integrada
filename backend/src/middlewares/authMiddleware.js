const jwt = require('jsonwebtoken');

function autenticarToken(req, res, next) {
    const autorizacao = req.headers.authorization;

    if (!autorizacao) {
        return res.status(401).json({
            mensagem: 'Token nao informado.'
        });
    }

    const partes = autorizacao.split(' ');

    if (partes.length !== 2 || partes[0] !== 'Bearer') {
        return res.status(401).json({
            mensagem: 'Formato do token invalido.'
        });
    }

    const token = partes[1];

    try {
        const dados = jwt.verify(token, process.env.JWT_SECRET);

        req.usuario = dados;

        next();
    } catch (erro) {
        return res.status(401).json({
            mensagem: 'Token invalido ou expirado.'
        });
    }
}

function apenasBibliotecario(req, res, next) {
    if (!req.usuario || req.usuario.perfil !== 'bibliotecario') {
        return res.status(403).json({
            mensagem: 'Acesso restrito a bibliotecarios.'
        });
    }

    next();
}

autenticarToken.autenticarToken = autenticarToken;
autenticarToken.apenasBibliotecario = apenasBibliotecario;

module.exports = autenticarToken;
