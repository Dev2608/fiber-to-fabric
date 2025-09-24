module.exports = function (sequelize, DataTypes) {
    var size_beam_orders = sequelize.define(
      "size_beam_orders",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          order_date: {
            type: DataTypes.DATE,
            allowNull: false
          },
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          machine_type: {
            type: DataTypes.STRING,
            allowNull: false
          },
          supplier_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          yarn_stock_company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          purchased_to_company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          order_no: {
            type: DataTypes.STRING,
            allowNull: false
          },
          rate_per_kg: {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          credit_day: {
            type: DataTypes.INTEGER,
            allowNull: false
          },
          created_by: {
            type: DataTypes.STRING,
            allowNull: false
          },
          pending_meter : {
            type: DataTypes.FLOAT,
            allowNull: false
          },
          status: {
            type: DataTypes.ENUM("PENDING", "DELIVERED", "CANCELED", "FINISHED"),
            allowNull: false,
            defaultValue : "PENDING"
          },
          print_challan_status: {
            type: DataTypes.ENUM("PENDING", "PRINTED", "CANCELED"),
            allowNull: false,
            defaultValue : "PENDING"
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
        tableName: "size_beam_orders",
        freezeTableName: true,
        paranoid: true,
      }
    );

    size_beam_orders.associate = function (models) {
        size_beam_orders.hasMany(models.size_beam_order_details, {
            foreignKey: "size_beam_order_id",
        });
        size_beam_orders.belongsTo(models.companies, {
            foreignKey: "purchased_to_company_id",
            sourceKey: "id"
        })

        size_beam_orders.belongsTo(models.yarn_stock_company, {
            foreignKey: "yarn_stock_company_id",
        })

        size_beam_orders.belongsTo(models.supplier, {
            foreignKey: "supplier_id",
            targetKey: "user_id"
        })
    }
  
    return size_beam_orders;
  };
  