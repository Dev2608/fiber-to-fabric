module.exports = function (sequelize, DataTypes) {
    var particular_List = sequelize.define(
      "particular_List",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          particular: {
            type: DataTypes.STRING,
            allowNull: false
          },
          type: {
            type: DataTypes.JSON,
            allowNull: false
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
        tableName: "particular_List",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return particular_List;
  };
  