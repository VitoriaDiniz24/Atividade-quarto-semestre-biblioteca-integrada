const {
    sequelize,
    Emprestimo,
    Usuario,
    Livro
} = require('../models');

// LISTAR EMPRESTIMOS (BIBLIOTECARIO VE TODOS; LEITOR VE APENAS OS PROPRIOS)
async function listarEmprestimos(req, res, next) {
    try {
        const { status } = req.query;
        const { id: usuarioIdLogado, perfil } = req.usuario;
        const filtro = {};

        if (status === 'ativo' || status === 'devolvido') {
            filtro.status = status;
        }

        if (perfil !== 'bibliotecario') {
            filtro.usuario_id = Number(usuarioIdLogado);
        }

        const emprestimos = await Emprestimo.findAll({
            where: filtro,
            include: [
                {
                    model: Usuario,
                    attributes: ['id', 'nome']
                },
                {
                    model: Livro,
                    attributes: ['id', 'titulo']
                }
            ],
            order: [['id', 'DESC']]
        });

        return res.status(200).json(emprestimos);
    } catch (erro) {
        next(erro);
    }
}

// REALIZAR EMPRESTIMO (BALCAO PARA BIBLIOTECARIO vs. SELF-SERVICE PARA LEITOR)
async function realizarEmprestimo(req, res, next) {
    try {
        const { id: usuarioIdLogado, perfil } = req.usuario;
        const { usuario_id, livro_id, dias_prazo } = req.body;

        if (
            !Number.isInteger(Number(livro_id)) ||
            Number(livro_id) <= 0 ||
            !Number.isInteger(Number(dias_prazo)) ||
            Number(dias_prazo) <= 0
        ) {
            return res.status(400).json({
                mensagem: 'Informe livro_id e dias_prazo validos.'
            });
        }

        let usuarioIdDestino;

        if (perfil === 'bibliotecario') {
            if (!Number.isInteger(Number(usuario_id)) || Number(usuario_id) <= 0) {
                return res.status(400).json({
                    mensagem: 'Bibliotecarios devem selecionar o usuario para o emprestimo.'
                });
            }
            usuarioIdDestino = Number(usuario_id);
        } else {
            if (
                usuario_id !== undefined &&
                usuario_id !== null &&
                usuario_id !== '' &&
                Number(usuario_id) !== Number(usuarioIdLogado)
            ) {
                return res.status(403).json({
                    mensagem: 'Leitores nao tem permissao para realizar emprestimos em nome de outros usuarios.'
                });
            }
            usuarioIdDestino = Number(usuarioIdLogado);
        }

        await sequelize.query(
            'CALL realizar_emprestimo(:usuarioId, :livroId, :diasPrazo)',
            {
                replacements: {
                    usuarioId: usuarioIdDestino,
                    livroId: Number(livro_id),
                    diasPrazo: Number(dias_prazo)
                }
            }
        );

        return res.status(201).json({
            mensagem: 'Emprestimo realizado com sucesso!'
        });
    } catch (erro) {
        next(erro);
    }
}

// REGISTRAR DEVOLUCAO
async function devolverEmprestimo(req, res, next) {
    try {
        const emprestimoId = Number(req.params.id);
        const emprestimo = await Emprestimo.findByPk(emprestimoId);

        if (!emprestimo) {
            return res.status(404).json({
                mensagem: 'Emprestimo nao encontrado.'
            });
        }

        if (emprestimo.status !== 'ativo') {
            return res.status(400).json({
                mensagem: 'Este emprestimo ja foi devolvido.'
            });
        }

        await emprestimo.update({
            status: 'devolvido',
            data_devolucao: new Date()
        });

        return res.status(200).json({
            mensagem: 'Devolucao registrada com sucesso!'
        });
    } catch (erro) {
        next(erro);
    }
}

// CONSULTAR DIAS DE ATRASO USANDO A FUNCTION
async function consultarAtraso(req, res, next) {
    try {
        const emprestimoId = Number(req.params.id);
        const emprestimo = await Emprestimo.findByPk(emprestimoId);

        if (!emprestimo) {
            return res.status(404).json({
                mensagem: 'Emprestimo nao encontrado.'
            });
        }

        if (
            req.usuario.perfil !== 'bibliotecario' &&
            Number(emprestimo.usuario_id) !== Number(req.usuario.id)
        ) {
            return res.status(403).json({
                mensagem: 'Voce nao tem permissao para consultar este emprestimo.'
            });
        }

        const [resultado] = await sequelize.query(
            'SELECT calcular_dias_atraso(:emprestimoId) AS dias_atraso',
            {
                replacements: {
                    emprestimoId: emprestimoId
                }
            }
        );

        return res.status(200).json({
            emprestimo_id: emprestimoId,
            dias_atraso: resultado[0].dias_atraso
        });
    } catch (erro) {
        next(erro);
    }
}

module.exports = {
    listarEmprestimos,
    realizarEmprestimo,
    devolverEmprestimo,
    consultarAtraso
};
