module.exports = function (sequelize, DataTypes) {
    var Machine_names = sequelize.define(
      "machine_names",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          machine_name: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          machine_type: {
            type: DataTypes.STRING,
            allowNull: false,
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
        tableName: "machine_names",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return Machine_names;
  };
  