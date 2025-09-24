module.exports = function (sequelize, DataTypes) {
    var beam_sales_detail = sequelize.define(
      "beam_sales_detail",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          beam_sale_id : {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          recive_beam_id : {
            type: DataTypes.INTEGER,
          },
          job_beam_id : {
            type: DataTypes.INTEGER,    
            allowNull: true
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
      },
      {
        tableName: "beam_sales_detail",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return beam_sales_detail;
  };
  