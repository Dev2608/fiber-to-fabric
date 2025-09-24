'use strict';

module.exports = function (sequelize, DataTypes) {
  const yarn_challan_return = sequelize.define(
    'yarn_challan_return',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      yarn_challan_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      return_quantity: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
        allowNull: false,
      },
      return_cartoon: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
        allowNull: false,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      company_id : {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        allowNull: false,
      },
      updatedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        allowNull: false,
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'yarn_challan_return',
      freezeTableName: true,
      paranoid: true,
    }
  );

  yarn_challan_return.associate = function (models) {
    yarn_challan_return.belongsTo(models.yarn_receive_challans, {
      foreignKey: 'yarn_challan_id',
    });

    yarn_challan_return.hasOne(models.debit_notes, {
      foreignKey: 'yarn_return_id',
    });
  };

  return yarn_challan_return;
};
