const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// CADASTRAR USUARIO (PADRAO: PERFIL LEITOR)
async function cadastrar(req, res, next) {
    try {
        const { nome, email, senha } = req.body;

        if (typeof nome !== 'string' || nome.trim() === '') {
            return res.status(400).json({
                mensagem: 'O nome e obrigatorio.'
            });
        }

        if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
            return res.status(400).json({
                mensagem: 'Informe um endereco de email valido.'
            });
        }

        if (typeof senha !== 'string' || senha.trim().length < 6) {
            return res.status(400).json({
                mensagem: 'A senha deve ser um texto com pelo menos 6 caracteres.'
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        const usuarioExistente = await Usuario.findOne({
            where: { email: emailNormalizado }
        });

        if (usuarioExistente) {
            return res.status(409).json({
                mensagem: 'Este email ja esta cadastrado.'
            });
        }

        const senhaCriptografada = await bcrypt.hash(senha, 10);

        const novoUsuario = await Usuario.create({
            nome: nome.trim(),
            email: emailNormalizado,
            senha: senhaCriptografada,
            perfil: 'leitor'
        });

        return res.status(201).json({
            mensagem: 'Usuario cadastrado com sucesso!',
            usuario: {
                id: novoUsuario.id,
                nome: novoUsuario.nome,
                email: novoUsuario.email,
                perfil: novoUsuario.perfil
            }
        });
    } catch (erro) {
        next(erro);
    }
}

// REALIZAR LOGIN (INCLUI PERFIL NO TOKEN JWT)
async function login(req, res, next) {
    try {
        const { email, senha } = req.body;

        if (typeof email !== 'string' || typeof senha !== 'string' || !email.trim() || !senha) {
            return res.status(400).json({
                mensagem: 'Informe email e senha validos.'
            });
        }

        const usuario = await Usuario.findOne({
            where: { email: email.trim().toLowerCase() }
        });

        if (!usuario) {
            return res.status(401).json({
                mensagem: 'Email ou senha incorretos.'
            });
        }

        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

        if (!senhaCorreta) {
            return res.status(401).json({
                mensagem: 'Email ou senha incorretos.'
            });
        }

        const token = jwt.sign(
            {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                perfil: usuario.perfil
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1h'
            }
        );

        return res.status(200).json({
            mensagem: 'Login realizado com sucesso!',
            token: token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email,
                perfil: usuario.perfil
            }
        });
    } catch (erro) {
        next(erro);
    }
}

module.exports = {
    cadastrar,
    login
};
