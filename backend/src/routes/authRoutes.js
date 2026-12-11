const express = require('express');
const router = express.Router();

const {
    cadastrar,
    login
} = require('../controllers/authController');

// Cadastro de usuario
router.post('/cadastro', cadastrar);

// Login de usuario
router.post('/login', login);

module.exports = router;
