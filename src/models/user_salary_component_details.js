'use strict';
module.exports = (sequelize, DataTypes) => {
    const user_salary_component_details = sequelize.define('user_salary_component_details', {
        id: {
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
            type: DataTypes.INTEGER,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        bonus: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        deduction: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        created_by : {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        company_id : {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        cf_advance: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        time_slice: {
            type: DataTypes.ENUM('month', '1_to_15', '16_to_31'),
            allowNull: false,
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
        tableName: 'user_salary_component_details',
        freezeTableName: true,
        paranoid: true,
    });

    return user_salary_component_details;
};
