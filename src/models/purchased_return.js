'use strict';
module.exports = (sequelize, DataTypes) => {
  const purchased_return = sequelize.define('purchased_return', {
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
    purchase_challan_id : {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    supplier_name : {
      type: DataTypes.STRING,
      allowNull: true
    },
    quality_id : {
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
    }
  }, {
    tableName: 'purchased_return',
    freezeTableName: true,
    paranoid: true,
  });

  // Associations can be defined here
  purchased_return.associate = function(models) {
    // Example association
    purchased_return.belongsTo(models.companies, { foreignKey: 'company_id' });
    purchased_return.belongsTo(models.purchase_taka_challan, { foreignKey: 'purchase_challan_id'});
    purchased_return.hasOne(models.debit_notes, { foreignKey: 'purchase_return_id' });
  };

  return purchased_return;
};
