module.exports = function (sequelize, DataTypes) {
    var purchase_sub_head_lists = sequelize.define(
      "purchase_sub_head_list",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        sub_type_name: {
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
        tableName: "purchase_sub_head_lists",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return purchase_sub_head_lists;
  };
  