'use strict';
module.exports = (sequelize, DataTypes) => {
    const user_attendances = sequelize.define('user_attendances', {
        id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            type: DataTypes.INTEGER,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        company_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        hours: {
            type: DataTypes.INTEGER,
            allowNull: true,
            defaultValue: 0
        },
        created_by: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        shift: {
            type: DataTypes.ENUM('day', 'night'),
            allowNull: true,
            defaultValue: 'day',
        },
        is_over_time: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
        },
        present: {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false,
        },
        present_count: {
            type: DataTypes.FLOAT,
            allowNull: true
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: true
        },
        updatedAt: {
            type: DataTypes.DATE,
            allowNull: true
        },
        deletedAt: {
            type: DataTypes.DATE,
            allowNull: true
        },
    }, {
        tableName: 'user_attendances',
        freezeTableName: true,
        paranoid: true,
    });


    user_attendances.associate = function (models) {
        user_attendances.belongsTo(models.employers, { foreignKey: 'user_id', targetKey: 'user_id' });
    }

    return user_attendances;
};
