const autenticarToken = require('../middlewares/authMiddleware');
const { apenasBibliotecario } = autenticarToken;
const validarIdParam = require('../middlewares/validarIdParam');
const express = require('express');
const router = express.Router();

router.use(autenticarToken);

const {
    listarLivros,
    buscarLivro,
    cadastrarLivro,
    atualizarLivro,
    excluirLivro
} = require('../controllers/livroController');

router.get('/', listarLivros);
router.get('/:id', validarIdParam, buscarLivro);
router.post('/', apenasBibliotecario, cadastrarLivro);
router.put('/:id', apenasBibliotecario, validarIdParam, atualizarLivro);
router.delete('/:id', apenasBibliotecario, validarIdParam, excluirLivro);

module.exports = router;
