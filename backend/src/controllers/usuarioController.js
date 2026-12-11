const { Usuario } = require('../models');

// LISTAR USUARIOS (USO EXCLUSIVO DO BIBLIOTECARIO NO BALCAO)
async function listarUsuarios(req, res, next) {
    try {
        const usuarios = await Usuario.findAll({
            attributes: ['id', 'nome', 'email', 'perfil'],
            order: [['nome', 'ASC']]
        });

        return res.status(200).json(usuarios);
    } catch (erro) {
        next(erro);
    }
}

module.exports = {
    listarUsuarios
};
