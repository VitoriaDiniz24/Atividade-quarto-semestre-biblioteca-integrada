const express = require('express');
const router = express.Router();

const autenticarToken = require('../middlewares/authMiddleware');
const { apenasBibliotecario } = autenticarToken;
const validarIdParam = require('../middlewares/validarIdParam');

const {
    listarEmprestimos,
    realizarEmprestimo,
    devolverEmprestimo,
    consultarAtraso
} = require('../controllers/emprestimoController');

router.use(autenticarToken);

router.get('/', listarEmprestimos);
router.post('/realizar', realizarEmprestimo);
router.put('/:id/devolver', apenasBibliotecario, validarIdParam, devolverEmprestimo);
router.get('/:id/atraso', validarIdParam, consultarAtraso);

module.exports = router;
