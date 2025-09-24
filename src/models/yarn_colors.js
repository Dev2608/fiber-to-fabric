module.exports = function (sequelize, DataTypes) {
    var Yarn_colors = sequelize.define(
      "yarn_colors",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          yarn_color: {
            type: DataTypes.STRING,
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
        tableName: "yarn_colors",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return Yarn_colors;
  };
  