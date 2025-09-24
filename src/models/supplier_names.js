module.exports = function (sequelize, DataTypes) {
    var Supplier_names = sequelize.define(
      "supplier_names",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          supplier_name: {
            allowNull: false,
            type: DataTypes.STRING
          },
          company_id : {
            type: DataTypes.INTEGER,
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
        tableName: "supplier_names",
        freezeTableName: true,
        paranoid: true,
      }
    );

    return Supplier_names;
  };
  