const sequelize = require('../config/database');
const { DataTypes } = require('sequelize');

const Autor = require('./Autor')(sequelize, DataTypes);
const Livro = require('./Livro')(sequelize, DataTypes);
const Usuario = require('./Usuario')(sequelize, DataTypes);
const Emprestimo = require('./Emprestimo')(sequelize, DataTypes);

// Relacionamento: um autor possui vários livros
Autor.hasMany(Livro, {
    foreignKey: 'autor_id'
});

Livro.belongsTo(Autor, {
    foreignKey: 'autor_id'
});

// Relacionamento: um usuario possui varios emprestimos
Usuario.hasMany(Emprestimo, {
    foreignKey: 'usuario_id'
});

Emprestimo.belongsTo(Usuario, {
    foreignKey: 'usuario_id'
});

// Relacionamento: um livro pode aparecer em varios emprestimos
Livro.hasMany(Emprestimo, {
    foreignKey: 'livro_id'
});

Emprestimo.belongsTo(Livro, {
    foreignKey: 'livro_id'
});

module.exports = {
    sequelize,
    Autor,
    Livro,
    Usuario,
    Emprestimo
};