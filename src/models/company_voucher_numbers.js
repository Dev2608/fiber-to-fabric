// companyPartner.js

'use strict';
module.exports = (sequelize, DataTypes) => {
  const company_voucher_numbers = sequelize.define('company_voucher_numbers', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    company_id : {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    is_credited : {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false
    },
    voucher_no : {
      type: DataTypes.STRING,
      allowNull: true
    },
    createdAt : {
        type : DataTypes.DATE,
        allowNull : true
    },
    updatedAt : {
        type : DataTypes.DATE,
        allowNull : true,
        defaultValue : DataTypes.NOW
    },
    deletedAt : {
        type : DataTypes.DATE,
        allowNull : true
    }
  }, {
    tableName: 'company_voucher_numbers',
    freezeTableName: true,
    paranoid: true,
  });

  return company_voucher_numbers;
};
