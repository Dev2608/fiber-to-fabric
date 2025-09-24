// companyPartner.js

'use strict';
module.exports = (sequelize, DataTypes) => {
  const Company_partners = sequelize.define('company_partners', {
    id: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    first_name: { type: DataTypes.STRING, allowNull: true },
    last_name: { type: DataTypes.STRING, allowNull: true },
    ratio: { type: DataTypes.FLOAT, allowNull: true },
    capital: { type: DataTypes.INTEGER, allowNull: true },
    company_id: { type: DataTypes.INTEGER, allowNull: true },
    type : { type : DataTypes.STRING , allowNull : true},
    deletedAt : {
      type : DataTypes.DATE,
      allowNull : true
    },
  }, {
    tableName: 'company_partners',
    freezeTableName: true,
    paranoid: true,
  });

  return Company_partners;
};
