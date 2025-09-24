'use strict';

module.exports = (sequelize, DataTypes) => {
  const bill_payment_detail = sequelize.define('bill_payment_detail', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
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
    bank_id: {
      type: DataTypes.INTEGER,
      allowNull : true,
    },
    cheque_no: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    cheque_date: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull : true,
    },
    voucher_no: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    remark: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    passbook_id : {
      type : DataTypes.INTEGER,
      allowNull : true
    },
    cashbook_id : {
      type : DataTypes.INTEGER,
      allowNull : true
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    is_passbook_entry : {
      type : DataTypes.BOOLEAN,
      allowNull : true,
      defaultValue : false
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
    party_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    party_bank: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    is_full_payment: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    tds: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    round_off_amount: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    is_credited : {
      type : DataTypes.BOOLEAN,
      allowNull : true,
      defaultValue : false
    }
  }, {
    tableName: 'bill_payment_detail',
    paranoid: true,
    timestamps: true,
  });

  bill_payment_detail.associate = (models) => {
    bill_payment_detail.hasMany(models.bill_payments, {
      foreignKey: 'bill_payment_detail_id',
      sourceKey: 'id',
    });

    bill_payment_detail.belongsTo(models.supplier, {
      foreignKey: 'supplier_id',
      targetKey: 'user_id',
    })

    bill_payment_detail.belongsTo(models.company_bank_details, {
      foreignKey: 'bank_id',
      targetKey: 'id',
    })

    bill_payment_detail.belongsTo(models.users, {
      foreignKey: 'created_by',
      targetKey: 'id',
    })

    bill_payment_detail.belongsTo(models.cashbook_audit, {
      foreignKey: 'cashbook_id',
      targetKey: 'id',
    })

    bill_payment_detail.belongsTo(models.passbook_audit, {
      foreignKey: 'passbook_id',
      targetKey: 'id',
    })
  };

  return bill_payment_detail;
};
