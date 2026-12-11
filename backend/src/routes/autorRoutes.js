const autenticarToken = require('../middlewares/authMiddleware');
const { apenasBibliotecario } = autenticarToken;
const validarIdParam = require('../middlewares/validarIdParam');
const express = require('express');
const router = express.Router();

router.use(autenticarToken);

const {
    listarAutores,
    buscarAutor,
    cadastrarAutor,
    atualizarAutor,
    excluirAutor
} = require('../controllers/autorController');

router.get('/', listarAutores);
router.get('/:id', validarIdParam, buscarAutor);
router.post('/', apenasBibliotecario, cadastrarAutor);
router.put('/:id', apenasBibliotecario, validarIdParam, atualizarAutor);
router.delete('/:id', apenasBibliotecario, validarIdParam, excluirAutor);

module.exports = router;
