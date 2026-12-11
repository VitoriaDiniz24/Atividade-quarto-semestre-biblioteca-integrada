module.exports = (sequelize, DataTypes) => {
    const Usuario = sequelize.define('Usuario', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nome: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        email: {
            type: DataTypes.STRING(150),
            allowNull: false,
            unique: true
        },
        senha: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        perfil: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: 'leitor',
            validate: {
                isIn: {
                    args: [['leitor', 'bibliotecario']],
                    msg: 'Perfil invalido. Use leitor ou bibliotecario.'
                }
            }
        }
    }, {
        tableName: 'usuarios',
        timestamps: false
    });

    return Usuario;
};
