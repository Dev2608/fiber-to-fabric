module.exports = function (sequelize, DataTypes) {
    var quality_names = sequelize.define(
      "quality_names",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          quality_name: {
            type: DataTypes.STRING,
            allowNull: true
          },
          is_active: {
            type: DataTypes.BOOLEAN,
            defaultValue: true
          },
          quality_weight: {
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
        tableName: "quality_names",
        freezeTableName: true,
        paranoid: true,
      }
    );

    return quality_names;
  };
  