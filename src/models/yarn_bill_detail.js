module.exports = function (sequelize, DataTypes) {
    var yarn_bill_detail = sequelize.define(
      "yarn_bill_detail",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          bill_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          yarn_challan_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          quantity_rate: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          quantity_amount: {
            type: DataTypes.FLOAT,
            allowNull: true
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
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
      },
      {
        tableName: "yarn_bill_detail",
        freezeTableName: true,
        paranoid: true,
      }
    );

    yarn_bill_detail.associate = function (models) {
      yarn_bill_detail.belongsTo(models.yarn_bills, {
        foreignKey: "bill_id",
        targetKey: "id",
      });
      yarn_bill_detail.belongsTo(models.yarn_receive_challans, {
        foreignKey: "yarn_challan_id",
        targetKey: "id",
      });
    };
  
    return yarn_bill_detail;
  };
  