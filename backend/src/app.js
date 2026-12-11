
const express = require('express');
const cors = require('cors');

const logger = require('./middlewares/logger');
const tratamentoErros = require('./middlewares/tratamentoerros');

require('dotenv').config();

const emprestimoRoutes = require('./routes/emprestimoRoutes');
const authRoutes = require('./routes/authRoutes');
const livroRoutes = require('./routes/livroRoutes');
const autorRoutes = require('./routes/autorRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Registro das requisicoes
app.use(logger);

// Rotas
app.use('/emprestimos', emprestimoRoutes);
app.use('/auth', authRoutes);
app.use('/livros', livroRoutes);
app.use('/autores', autorRoutes);
app.use('/usuarios', usuarioRoutes);

// Rota inicial
app.get('/', (req, res) => {
    res.json({
        mensagem: 'Bem-vindo ao BookFlow!'
    });
});

// Tratamento centralizado de erros
app.use(tratamentoErros);

module.exports = app;
