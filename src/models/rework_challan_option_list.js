'use strict';

module.exports = (sequelize, DataTypes) => {
  const rework_challan_option_list = sequelize.define('rework_challan_option_list', {
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    option: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    company_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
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
  }, {
    tableName: 'rework_challan_option_list',
    freezeTableName: true,
    paranoid: true,
  });

  rework_challan_option_list.associate = function(models) {
    // Define associations here if any
  };

  return rework_challan_option_list;
};
