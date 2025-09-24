'use strict';

module.exports = (sequelize, DataTypes) => {
  const bill_payments = sequelize.define('bill_payments', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull : true,
    },
    bill_id: {
      type: DataTypes.INTEGER,
      allowNull : true,
    },
    model  :{
      type: DataTypes.STRING,
      allowNull : true,
    },
    bill_no : {
      type: DataTypes.STRING,
      allowNull : true,
    },
    supplier_id: {
      type: DataTypes.INTEGER,
      allowNull : true,
    },
    company_id: {
      type: DataTypes.INTEGER,
      allowNull : true,
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull : true,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull : true,
    },
    net_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull : true,
    },
    bill_date: {
      type: DataTypes.DATE,
      allowNull : true,
    },
    due_date: {
      type: DataTypes.DATE,
      allowNull : true,
    },
    part_payment: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    tds: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    less_percentage: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    plus_percentage: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    is_paid: {
      type: DataTypes.BOOLEAN,
      allowNull : true,
    },
    bill_payment_detail_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull : true,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull : true,
      defaultValue: DataTypes.NOW,
    },
    paid_amount : {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    tds_net_amount : {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    party_id : {
      type: DataTypes.INTEGER,
      allowNull: true,
    }
  }, {
    tableName: 'bill_payments',
    paranoid: true,
    timestamps: true,
  });

  bill_payments.associate = (models) => {
    bill_payments.belongsTo(models.bill_payment_detail, {
      foreignKey: 'bill_payment_detail_id',
      sourceKey: 'id',
    });
  };

  return bill_payments;
};
