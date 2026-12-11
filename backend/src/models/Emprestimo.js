module.exports = (sequelize, DataTypes) => {
    const Emprestimo = sequelize.define('Emprestimo', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        usuario_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        livro_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        data_emprestimo: {
            type: DataTypes.DATEONLY,
            allowNull: true
        },
        data_prevista: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        data_devolucao: {
            type: DataTypes.DATEONLY,
            allowNull: true
        },
        status: {
            type: DataTypes.STRING(20),
            allowNull: true,
            defaultValue: 'ativo'
        }
    }, {
        tableName: 'emprestimos',
        timestamps: false
    });

    return Emprestimo;
};