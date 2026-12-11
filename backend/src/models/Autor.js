module.exports = (sequelize, DataTypes) => {
    const Autor = sequelize.define('Autor', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nome: {
            type: DataTypes.STRING(150),
            allowNull: false
        },
        nacionalidade: {
            type: DataTypes.STRING(80),
            allowNull: true
        }
    }, {
        tableName: 'autores',
        timestamps: false
    });

    return Autor;
};