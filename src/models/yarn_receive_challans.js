module.exports = function (sequelize, DataTypes) {
    var Yarn_receive_challans = sequelize.define(
      "yarn_receive_challans",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          yarn_stock_company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          yarn_order_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          challan_date: {
            type: DataTypes.DATE,
            allowNull: false
          },
          challan_no: {
            type: DataTypes.STRING,
            allowNull: false
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          receive_quantity: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          lot_no: {
            type: DataTypes.STRING,
            allowNull: true
          },
          receive_cartoon_pallet: {
            type: DataTypes.STRING,
            allowNull: true
          },
          is_bill_created: {
            type: DataTypes.BOOLEAN,
            defaultValue : 0,
            allowNull : true
          },
          is_return : {
            type : DataTypes.BOOLEAN,
            defaultValue : 0,
            allowNull : true
          },
          yarn_challan_return_id : {
            type : DataTypes.INTEGER,
            allowNull : true,
            defaultValue : 0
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
          is_manually: { 
            type: DataTypes.STRING, 
            allowNull: true
          },
      },
      {
        tableName: "yarn_receive_challans",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Yarn_receive_challans.associate = function (models) {
      Yarn_receive_challans.belongsTo(models.yarn_stock_company, {
        foreignKey: "yarn_stock_company_id"
      });
      Yarn_receive_challans.belongsTo(models.users, {foreignKey : "created_by"}),
      Yarn_receive_challans.belongsTo(models.companies, {foreignKey : "company_id"})
      Yarn_receive_challans.hasOne(models.yarn_bill_detail, {foreignKey : "yarn_challan_id", sourceKey : "id"})
      Yarn_receive_challans.belongsTo(models.yarn_orders, {foreignKey : "yarn_order_id"})
      Yarn_receive_challans.hasOne(models.yarn_challan_return, {foreignKey : "yarn_challan_id", sourceKey : "id"})
    }
  
    return Yarn_receive_challans;
  };
  