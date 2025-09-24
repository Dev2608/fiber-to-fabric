"use strict";
module.exports = (sequelize, DataTypes) => {
  const schedule_gray_order_delivery = sequelize.define(
    "schedule_gray_order_delivery",
    {
      id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      gray_order_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      party_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      quality_id : {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      delivery_date: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      pending_taka: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      pending_meter: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      total_taka: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      total_meter: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      company_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      status : {
        type: DataTypes.STRING,
        allowNull: true
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: "schedule_gray_order_delivery",
      freezeTableName: true,
      paranoid: true,
    }
  );

  schedule_gray_order_delivery.associate = function (models) {
    schedule_gray_order_delivery.belongsTo(models.gray_orders, {
      foreignKey: "gray_order_id",
    })

    schedule_gray_order_delivery.belongsTo(models.parties, {
      foreignKey: "party_id",
      targetKey: "user_id",
    })

    schedule_gray_order_delivery.belongsTo(models.inhouse_quality, {
      foreignKey: "quality_id",
    })

    schedule_gray_order_delivery.belongsTo(models.users, {
      foreignKey: "created_by",
    })
  };

  return schedule_gray_order_delivery;
};
