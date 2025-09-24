module.exports = function (sequelize, DataTypes) {
    let opening_production_stocks = sequelize.define(
      "opening_production_stocks",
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
          quality_id: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          total_taka: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          total_meter: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          sold_meter: {
            type: DataTypes.INTEGER,
            allowNull: true,
          },
          sold_taka: {
            type: DataTypes.INTEGER,
            allowNull: true,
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
          machine_name : {
            type: DataTypes.STRING,
            allowNull: true
          },
          updatedAt: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
          },
      },
      {
        tableName: "opening_production_stocks",
        freezeTableName: true,
        paranoid: true,
      }
    );

    opening_production_stocks.associate = function (models) {
      opening_production_stocks.belongsTo(models.inhouse_quality, { foreignKey: "quality_id" });
      opening_production_stocks.belongsTo(models.users, { foreignKey: "created_by" });
    };
  
    return opening_production_stocks;
  };
  