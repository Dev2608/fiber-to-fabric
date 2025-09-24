'use strict';
module.exports = (sequelize, DataTypes) => {
  const sale_challan_return = sequelize.define('sale_challan_return', {
    id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      autoIncrement: true,
      primaryKey: true
    },
    company_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    sale_challan_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    supplier_name: {
      type: DataTypes.STRING,
      allowNull: true
    },
    quality_id: {
      type: DataTypes.INTEGER,
      allowNull: true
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
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    party_id : {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    tableName: 'sale_challan_return',
    freezeTableName: true,
    paranoid: true,
  });

  // Associations can be defined here
  sale_challan_return.associate = function(models) {
    // Example association
    sale_challan_return.belongsTo(models.companies, { foreignKey: 'company_id' });
    sale_challan_return.belongsTo(models.sale_challans, { foreignKey: 'sale_challan_id'});
    sale_challan_return.hasOne(models.credit_notes, { foreignKey: 'sale_return_id' });
  };

  return sale_challan_return;
};
