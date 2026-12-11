const { Op } = require('sequelize');
const { Autor, Livro } = require('../models');

// LISTAR AUTORES (COM FILTRO OPCIONAL POR NOME)
async function listarAutores(req, res, next) {
    try {
        const { nome } = req.query;
        const filtro = {};

        if (typeof nome === 'string' && nome.trim() !== '') {
            filtro.nome = {
                [Op.iLike]: `%${nome.trim()}%`
            };
        }

        const autores = await Autor.findAll({
            where: filtro,
            order: [['id', 'ASC']]
        });

        return res.status(200).json(autores);
    } catch (erro) {
        next(erro);
    }
}

// BUSCAR AUTOR POR ID
async function buscarAutorPorId(req, res, next) {
    try {
        const autorId = Number(req.params.id);

        if (!Number.isInteger(autorId) || autorId <= 0) {
            return res.status(400).json({
                mensagem: 'ID invalido. Informe um numero inteiro positivo.'
            });
        }

        const autor = await Autor.findByPk(autorId);

        if (!autor) {
            return res.status(404).json({
                mensagem: 'Autor nao encontrado.'
            });
        }

        return res.status(200).json(autor);
    } catch (erro) {
        next(erro);
    }
}

// CADASTRAR AUTOR
async function cadastrarAutor(req, res, next) {
    try {
        const { nome, nacionalidade } = req.body;

        if (typeof nome !== 'string' || nome.trim() === '') {
            return res.status(400).json({
                mensagem: 'Informe um nome valido para o autor.'
            });
        }

        const novoAutor = await Autor.create({
            nome: nome.trim(),
            nacionalidade:
                typeof nacionalidade === 'string' && nacionalidade.trim() !== ''
                    ? nacionalidade.trim()
                    : null
        });

        return res.status(201).json(novoAutor);
    } catch (erro) {
        next(erro);
    }
}

// ATUALIZAR AUTOR
async function atualizarAutor(req, res, next) {
    try {
        const autorId = Number(req.params.id);

        if (!Number.isInteger(autorId) || autorId <= 0) {
            return res.status(400).json({
                mensagem: 'ID invalido. Informe um numero inteiro positivo.'
            });
        }

        const autor = await Autor.findByPk(autorId);

        if (!autor) {
            return res.status(404).json({
                mensagem: 'Autor nao encontrado.'
            });
        }

        const { nome, nacionalidade } = req.body;

        if (typeof nome !== 'string' || nome.trim() === '') {
            return res.status(400).json({
                mensagem: 'Informe um nome valido para o autor.'
            });
        }

        await autor.update({
            nome: nome.trim(),
            nacionalidade:
                typeof nacionalidade === 'string' && nacionalidade.trim() !== ''
                    ? nacionalidade.trim()
                    : null
        });

        return res.status(200).json(autor);
    } catch (erro) {
        next(erro);
    }
}

// EXCLUIR AUTOR (BLOQUEANDO SE HOUVER LIVROS VINCULADOS)
async function excluirAutor(req, res, next) {
    try {
        const autorId = Number(req.params.id);

        if (!Number.isInteger(autorId) || autorId <= 0) {
            return res.status(400).json({
                mensagem: 'ID invalido. Informe um numero inteiro positivo.'
            });
        }

        const autor = await Autor.findByPk(autorId);

        if (!autor) {
            return res.status(404).json({
                mensagem: 'Autor nao encontrado.'
            });
        }

        const livrosVinculados = await Livro.count({
            where: { autor_id: autorId }
        });

        if (livrosVinculados > 0) {
            return res.status(409).json({
                mensagem: 'Nao e possivel excluir o autor pois existem livros vinculados a ele.'
            });
        }

        await autor.destroy();

        return res.status(200).json({
            mensagem: 'Autor excluido com sucesso!'
        });
    } catch (erro) {
        next(erro);
    }
}

module.exports = {
    listarAutores,
    buscarAutorPorId,
    buscarAutor: buscarAutorPorId,
    cadastrarAutor,
    criarAutor: cadastrarAutor,
    atualizarAutor,
    editarAutor: atualizarAutor,
    excluirAutor,
    deletarAutor: excluirAutor
};