'use strict';
module.exports = (sequelize, DataTypes) => {
    const user_salary_paid_logs = sequelize.define('user_salary_paid_logs', {
        id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
          },
          user_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          time_slice: {
            type: DataTypes.ENUM('month', '1_to_15', '16_to_31'),
            allowNull: false,
          },
          salary_type : {
            type: DataTypes.STRING,
            allowNull: false
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          amount: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          from: {
            type: DataTypes.STRING,
            allowNull: true,
          },
          to: {
            type: DataTypes.STRING,
            allowNull: true,
          },
          createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
          },
          total_amount : {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          updatedAt: {
            type: DataTypes.DATE,
            allowNull: false,
          },
          deletedAt: {
            type: DataTypes.DATE,
            allowNull: true,
          },
    }, {
        tableName: 'user_salary_paid_logs',
        freezeTableName: true,
        paranoid: true,
    });

    user_salary_paid_logs.associate = function (models) {
        // associations can be defined here
        user_salary_paid_logs.belongsTo(models.users, {
          foreignKey: 'user_id',
        })
      };

      return user_salary_paid_logs;
};
