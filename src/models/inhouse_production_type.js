module.exports = function (sequelize, DataTypes) {
    var Inhouse_production_type = sequelize.define(
      "inhouse_production_type",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          quality_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
          },
          production_type: {
            type: DataTypes.ENUM('taka(in house)', 'purchase/trading', 'job'),
            allowNull: false,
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
        tableName: "inhouse_production_type",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Inhouse_production_type.associate = function (models) {
        Inhouse_production_type.belongsTo(models.inhouse_quality, { foreignKey: "id", sourceKey: "quality_id" });
    }
  
    return Inhouse_production_type;
  };
  