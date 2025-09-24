module.exports = function (sequelize, DataTypes) {
    var Yarn_orders = sequelize.define(
      "yarn_orders",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          order_type: {
            type: DataTypes.STRING,
            allowNull: true
          },
          created_by: {
            type: DataTypes.STRING,
            allowNull: true
          },
          yarn_stock_company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          supplier_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          order_no: {
            type: DataTypes.STRING,
            allowNull: true
          },
          supplier_name : {
            type: DataTypes.STRING,
            allowNull: true
          },
          lot_no: {
            type: DataTypes.STRING,
            allowNull: true
          },
          rate: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          freight: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          credit_days: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          yarn_grade: {
            type: DataTypes.STRING,
            allowNull: true
          },
          approx_amount: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          remark: {
            type: DataTypes.STRING,
            allowNull: true
          },
          quantity: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          delivered_quantity: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          pending_quantity: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          approx_cartoon: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          delivered_cartoon: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          pending_cartoon: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          pending_kg: {
            type: DataTypes.FLOAT,
            allowNull: true
          },
          status: {
            type: DataTypes.STRING,
            allowNull: true
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          order_date : {
            type: DataTypes.DATE,
            allowNull: true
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
        tableName: "yarn_orders",
        freezeTableName: true,
        paranoid: true,
      }
    );

    Yarn_orders.associate = function (models) {
        Yarn_orders.belongsTo(models.yarn_stock_company, {
            foreignKey: "yarn_stock_company_id"
        }),
        Yarn_orders.belongsTo(models.users, {foreignKey : "supplier_id"}),
        Yarn_orders.belongsTo(models.companies, {foreignKey : "company_id"})
    }
  
    return Yarn_orders;
  };
  