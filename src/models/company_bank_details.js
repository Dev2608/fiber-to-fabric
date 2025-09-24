// companyPartner.js

'use strict';
module.exports = (sequelize, DataTypes) => {
  const company_bank_details = sequelize.define('company_bank_details', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    company_id: {
        allowNull: false,
        type: DataTypes.INTEGER
      },
    bank_name: {
        allowNull: false,
        type: DataTypes.STRING
      },
    account_number: {
        allowNull: false,
        type: DataTypes.STRING
      },
    ifsc_code: {
        allowNull: false,
        type: DataTypes.STRING
      },
    account_type: {
        allowNull: false,
        type: DataTypes.STRING
      },
    created_by: {
        allowNull: false,
        type: DataTypes.INTEGER
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
    createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      balance: {
        type: DataTypes.FLOAT,
        allowNull: true,
        defaultValue: 0
      },
      deletedAt : {
        type : DataTypes.DATE,
        allowNull : true
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
  }, {
    tableName: 'company_bank_details',
    freezeTableName: true,
    paranoid: true,
  });

  return company_bank_details;
};
