module.exports = function (sequelize, DataTypes) {
    var Inhouse_weft_details = sequelize.define(
      "inhouse_weft_details",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          quality_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          yarn_stock_company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          pano: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          peak: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          dobby_rpm: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          production_per_day: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          read: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          tpm: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          weft_weight: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          total_weight: {
            type: DataTypes.FLOAT,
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
        tableName: "inhouse_weft_details",
        freezeTableName: true,
        paranoid: true,
      }
    );
     
    Inhouse_weft_details.associate = function (models) {
      // Inhouse_weft_details.belongsTo(models.inhouse_quality, {
      //   foreignKey: "quality_id", targetKey: "id" 
      //   });
      Inhouse_weft_details.belongsTo(models.yarn_stock_company, {
        foreignKey: "yarn_stock_company_id",
      });
  }
    
    return Inhouse_weft_details;
  };
  