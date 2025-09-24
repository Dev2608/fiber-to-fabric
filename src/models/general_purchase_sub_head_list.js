module.exports = function (sequelize, DataTypes) {
    var general_purchase_entry_particulars = sequelize.define(
      "general_purchase_entry_particular",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        particular_name: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        company_id: {
          type: DataTypes.INTEGER,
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
        tableName: "general_purchase_entry_particulars",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return general_purchase_entry_particulars;
  };
  