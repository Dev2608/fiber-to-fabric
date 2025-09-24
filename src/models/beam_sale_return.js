'use strict';
module.exports = (sequelize, DataTypes) => {
  const beam_sale_return = sequelize.define('beam_sale_return', {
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
    beam_sale_id: {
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
    supplier_id : {
      type: DataTypes.INTEGER,
      allowNull: true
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
    tableName: 'beam_sale_return',
    freezeTableName: true,
    paranoid: true,
  });

  // Associations can be defined here
  beam_sale_return.associate = function(models) {
    // Example association
    beam_sale_return.belongsTo(models.companies, { foreignKey: 'company_id' });
    beam_sale_return.belongsTo(models.beam_sale, { foreignKey: 'beam_sale_id'});
    beam_sale_return.hasOne(models.credit_notes, { foreignKey: 'beam_sale_return_id'});
  };

  return beam_sale_return;
};
