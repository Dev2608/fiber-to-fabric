const { types } = require("joi");

module.exports = function (sequelize, DataTypes) {
    var confirm_gst_for_particular_month = sequelize.define(
      "confirm_gst_for_particular_month",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          month: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          metadata: {
            type: DataTypes.TEXT,
            allowNull: false,
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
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
          type: {
            type: DataTypes.STRING, 
            allowNull: true
          }
      },
      {
        tableName: "confirm_gst_for_particular_month",
        freezeTableName: true,
        paranoid: true,
      }
    );

  
    return confirm_gst_for_particular_month;
  };
  