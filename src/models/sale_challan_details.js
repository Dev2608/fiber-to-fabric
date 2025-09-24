const { Model } = require("sequelize");

module.exports = function (sequelize, DataTypes) {
    var sale_challan_details = sequelize.define(
      "sale_challan_details",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        taka_no: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        meter: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        weight: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        sale_challan_id: {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        index: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        lot_no: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        company_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        model : {
          type: DataTypes.STRING,
          allowNull: true
        },
        sale_challan_return_id : {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        is_returned : {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false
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
      },
      {
        tableName: "sale_challan_details",
        freezeTableName: true,
        paranoid: true,
      }
    );

    sale_challan_details.associate = function (models) {
      sale_challan_details.belongsTo(models.sale_challans, {
        foreignKey: "sale_challan_id",
      });
    };
  
    return sale_challan_details;
  };
  