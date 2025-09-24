module.exports = function (sequelize, DataTypes) {
    var sale_challan_types = sequelize.define(
      "sale_challan_types",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        sale_challan_id: {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        sale_challan_type: {
          type: DataTypes.STRING,
          allowNull: true,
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
        deletedAt: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        tableName: "sale_challan_types",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return sale_challan_types;
  };
  