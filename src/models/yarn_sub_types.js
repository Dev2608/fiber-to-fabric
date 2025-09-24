module.exports = function (sequelize, DataTypes) {
    var Yarn_sub_types = sequelize.define(
      "yarn_sub_types",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          yarn_sub_type_name : {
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
        tableName: "yarn_sub_types",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return Yarn_sub_types;
  };
  