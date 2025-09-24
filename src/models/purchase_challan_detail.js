module.exports = function (sequelize, DataTypes) {
    var purchase_challan_detail = sequelize.define(
      "purchase_challan_detail",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          taka_challan_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          taka_no: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          meter: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          weight: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          in_stock: {
            type: DataTypes.BOOLEAN,
            allowNull: true
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          purchased_return_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          is_returned: {
            type: DataTypes.BOOLEAN,
            allowNull: true
          },
          sale_challan_id : {
            type: DataTypes.INTEGER,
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
      },
      {
        tableName: "purchase_challan_detail",
        freezeTableName: true,
        paranoid: true,
      }
    );

    purchase_challan_detail.associate = (models) => {
        purchase_challan_detail.belongsTo(models.purchase_taka_challan, { foreignKey: "taka_challan_id" });
        purchase_challan_detail.belongsTo(models.sale_challans, { foreignKey: "sale_challan_id" });
    }
  
    return purchase_challan_detail;
  };
  