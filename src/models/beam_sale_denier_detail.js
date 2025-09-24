module.exports = function (sequelize, DataTypes) {
    var beam_sales_denier_detail = sequelize.define(
      "beam_sales_denier_detail",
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
          quality_warp_detail_id : {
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
        tableName: "beam_sales_denier_detail",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return beam_sales_denier_detail;
  };
  