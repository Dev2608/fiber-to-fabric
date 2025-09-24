module.exports = function (sequelize, DataTypes) {
    var Employee_types = sequelize.define(
      "employee_types",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          employee_type: {
            type: DataTypes.STRING,
            allowNull: false,
          },
          salary_type: {
            type: DataTypes.JSON,
            allowNull: true,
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
        tableName: "employee_types",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return Employee_types;
  };
  