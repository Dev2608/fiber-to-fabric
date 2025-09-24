'use strict';

module.exports = (sequelize, DataTypes) => {
  const emi_calculator = sequelize.define('emi_calculator', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    company_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    pendingEMIs: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    account_number: {
      type: DataTypes.STRING,
      allowNull: false
    },
    loanAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    emiRate: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    dueDate: {
      type: DataTypes.STRING,
      allowNull: false
    },
    totalEMIs: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'emi_calculator',
    freezeTableName: true,
    timestamps: true
  });

  return emi_calculator;
};
