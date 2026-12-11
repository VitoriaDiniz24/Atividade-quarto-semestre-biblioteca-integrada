const { Op } = require('sequelize');
const { Livro, Autor, Emprestimo } = require('../models');

// LISTAR LIVROS
async function listarLivros(req, res, next) {
    try {
        const { titulo, autor_id } = req.query;
        const filtro = {};

        if (titulo && titulo.trim() !== '') {
            filtro.titulo = {
                [Op.iLike]: `%${titulo.trim()}%`
            };
        }

        if (autor_id && Number.isInteger(Number(autor_id)) && Number(autor_id) > 0) {
            filtro.autor_id = Number(autor_id);
        }

        const livros = await Livro.findAll({
            where: filtro,
            include: {
                model: Autor,
                attributes: ['id', 'nome']
            },
            order: [['titulo', 'ASC']]
        });

        return res.status(200).json(livros);
    } catch (erro) {
        next(erro);
    }
}

// BUSCAR LIVRO POR ID
async function buscarLivro(req, res, next) {
    try {
        const livro = await Livro.findByPk(req.params.id, {
            include: {
                model: Autor,
                attributes: ['id', 'nome']
            }
        });

        if (!livro) {
            return res.status(404).json({
                mensagem: 'Livro nao encontrado.'
            });
        }

        return res.status(200).json(livro);
    } catch (erro) {
        next(erro);
    }
}

// CADASTRAR LIVRO
async function cadastrarLivro(req, res, next) {
    try {
        const {
            titulo,
            isbn,
            ano_publicacao,
            quantidade_total,
            autor_id
        } = req.body;

        if (
            typeof titulo !== 'string' ||
            titulo.trim() === '' ||
            !Number.isInteger(Number(quantidade_total)) ||
            Number(quantidade_total) < 0 ||
            !Number.isInteger(Number(autor_id)) ||
            Number(autor_id) <= 0
        ) {
            return res.status(400).json({
                mensagem: 'Informe titulo, quantidade total e autor validos.'
            });
        }

        if (isbn !== undefined && isbn !== null && String(isbn).trim().length > 20) {
            return res.status(400).json({
                mensagem: 'O ISBN deve ter no maximo 20 caracteres.'
            });
        }

        if (
            ano_publicacao !== undefined &&
            ano_publicacao !== null &&
            ano_publicacao !== '' &&
            (!Number.isInteger(Number(ano_publicacao)) || Number(ano_publicacao) <= 0)
        ) {
            return res.status(400).json({
                mensagem: 'Ano de publicacao invalido.'
            });
        }

        const autor = await Autor.findByPk(autor_id);

        if (!autor) {
            return res.status(404).json({
                mensagem: 'Autor nao encontrado.'
            });
        }

        const total = Number(quantidade_total);
        const isbnLimpo = typeof isbn === 'string' && isbn.trim() !== ''
            ? isbn.trim()
            : null;

        const anoLimpo = (ano_publicacao !== undefined && ano_publicacao !== null && ano_publicacao !== '')
            ? Number(ano_publicacao)
            : null;

        const livro = await Livro.create({
            titulo: titulo.trim(),
            isbn: isbnLimpo,
            ano_publicacao: anoLimpo,
            quantidade_total: total,
            quantidade_disponivel: total,
            autor_id: Number(autor_id)
        });

        return res.status(201).json(livro);
    } catch (erro) {
        next(erro);
    }
}

// ATUALIZAR LIVRO (RECUSA EDICAO MANUAL DE QUANTIDADE_DISPONIVEL)
async function atualizarLivro(req, res, next) {
    try {
        const livro = await Livro.findByPk(req.params.id);

        if (!livro) {
            return res.status(404).json({
                mensagem: 'Livro nao encontrado.'
            });
        }

        const {
            titulo,
            isbn,
            ano_publicacao,
            quantidade_total,
            autor_id
        } = req.body;

        const dados = {};

        if (titulo !== undefined) {
            if (typeof titulo !== 'string' || titulo.trim() === '') {
                return res.status(400).json({
                    mensagem: 'O titulo do livro nao pode ficar vazio.'
                });
            }
            dados.titulo = titulo.trim();
        }

        if (isbn !== undefined) {
            if (isbn !== null && String(isbn).trim().length > 20) {
                return res.status(400).json({
                    mensagem: 'O ISBN deve ter no maximo 20 caracteres.'
                });
            }
            dados.isbn = typeof isbn === 'string' && isbn.trim() !== ''
                ? isbn.trim()
                : null;
        }

        if (ano_publicacao !== undefined) {
            if (ano_publicacao === null || ano_publicacao === '') {
                dados.ano_publicacao = null;
            } else if (!Number.isInteger(Number(ano_publicacao)) || Number(ano_publicacao) <= 0) {
                return res.status(400).json({
                    mensagem: 'Ano de publicacao invalido.'
                });
            } else {
                dados.ano_publicacao = Number(ano_publicacao);
            }
        }

        const novoTotal = quantidade_total !== undefined
            ? Number(quantidade_total)
            : livro.quantidade_total;

        if (!Number.isInteger(novoTotal) || novoTotal < 0) {
            return res.status(400).json({
                mensagem: 'Quantidade total invalida.'
            });
        }

        // CALCULA QUANTIDADE DISPONIVEL COM BASE NOS EMPRESTIMOS ATIVOS REAIS
        const emprestimosAtivos = await Emprestimo.count({
            where: {
                livro_id: livro.id,
                status: 'ativo'
            }
        });

        if (novoTotal < emprestimosAtivos) {
            return res.status(400).json({
                mensagem: `A quantidade total (${novoTotal}) nao pode ser menor que os exemplares atualmente emprestados (${emprestimosAtivos}).`
            });
        }

        dados.quantidade_total = novoTotal;
        dados.quantidade_disponivel = novoTotal - emprestimosAtivos;

        if (autor_id !== undefined) {
            if (!Number.isInteger(Number(autor_id)) || Number(autor_id) <= 0) {
                return res.status(400).json({
                    mensagem: 'Autor invalido.'
                });
            }

            const autor = await Autor.findByPk(autor_id);

            if (!autor) {
                return res.status(404).json({
                    mensagem: 'Autor nao encontrado.'
                });
            }

            dados.autor_id = Number(autor_id);
        }

        await livro.update(dados);

        return res.status(200).json({
            mensagem: 'Livro atualizado com sucesso!',
            livro
        });
    } catch (erro) {
        next(erro);
    }
}

// EXCLUIR LIVRO
async function excluirLivro(req, res, next) {
    try {
        const livro = await Livro.findByPk(req.params.id);

        if (!livro) {
            return res.status(404).json({
                mensagem: 'Livro nao encontrado.'
            });
        }

        await livro.destroy();

        return res.status(200).json({
            mensagem: 'Livro excluido com sucesso!'
        });
    } catch (erro) {
        next(erro);
    }
}

module.exports = {
    listarLivros,
    buscarLivro,
    cadastrarLivro,
    atualizarLivro,
    excluirLivro
};