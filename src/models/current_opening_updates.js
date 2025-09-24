"use strict";

module.exports = (sequelize, DataTypes) => {
  const current_opening_updates = sequelize.define(
    "current_opening_updates",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      company_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      is_opening: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
      particular_type: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      is_withdraw: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      company_bank_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
      },
      remark: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: DataTypes.NOW,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: "current_opening_updates",
    }
  );

  return current_opening_updates;
};
