module.exports = (sequelize, DataTypes) => {
    const Livro = sequelize.define('Livro', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        titulo: {
            type: DataTypes.STRING(150),
            allowNull: false
        },
        isbn: {
            type: DataTypes.STRING(20),
            allowNull: true
        },
        ano_publicacao: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        quantidade_total: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        quantidade_disponivel: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        autor_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        }
    }, {
        tableName: 'livros',
        timestamps: false
    });

    return Livro;
};