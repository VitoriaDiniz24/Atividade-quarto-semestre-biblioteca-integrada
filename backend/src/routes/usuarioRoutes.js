const express = require('express');
const router = express.Router();

const autenticarToken = require('../middlewares/authMiddleware');
const { apenasBibliotecario } = autenticarToken;
const { listarUsuarios } = require('../controllers/usuarioController');

// Protege a rota e restringe a bibliotecarios
router.use(autenticarToken, apenasBibliotecario);

// GET /usuarios
router.get('/', listarUsuarios);

module.exports = router;
