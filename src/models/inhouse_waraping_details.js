module.exports = function (sequelize, DataTypes) {
    var Inhouse_waraping_details = sequelize.define(
      "inhouse_waraping_details",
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
          tars: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          tpm: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          warping_weight: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          is_primary: {
            type: DataTypes.BOOLEAN,
            allowNull: true
          },
          total_weight: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          createdAt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          updatedAt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
          },
      },
      {
        tableName: "inhouse_waraping_details",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Inhouse_waraping_details.associate = function (models) {
        // Inhouse_waraping_details.belongsTo(models.inhouse_quality, {
        //   foreignKey: "quality_id", targetKey: "id"
        // });
        Inhouse_waraping_details.belongsTo(models.yarn_stock_company, {
          foreignKey: "yarn_stock_company_id",
        });
    }
  
    return Inhouse_waraping_details;
  };
  