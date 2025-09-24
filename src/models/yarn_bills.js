module.exports = function (sequelize, DataTypes) {
    var yarn_bills = sequelize.define(
      "yarn_bills",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            allowNull: false,
          },
          is_paid: {
            type: DataTypes.BOOLEAN,
            allowNull: true
          },
          is_partial_payment : {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          paid_amount : {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
        },
          order_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          supplier_company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          receive_quantity: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          invoice_no: {
            type: DataTypes.STRING,
            allowNull: true
          },
          bill_date: {
            type: DataTypes.DATE,
            allowNull: true,
            defaultValue: DataTypes.NOW
          },
          due_date: {
            type: DataTypes.DATE,
            allowNull: true
          },
          yarn_challan_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          freight_value: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          freight_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          is_discount: {
            type: DataTypes.BOOLEAN,
            allowNull: true
          },
          discount_brokerage_value: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          discount_brokerage_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          SGST_value: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          SGST_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          CGST_value: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          CGST_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          IGST_value: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          IGST_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          round_off_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          net_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          TDS_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          after_TDS_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          quantity_rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          quantity_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          TCS_value: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          TCS_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          }, 
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          yarn_stock_company_id : {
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
          deletedAt : {
            type : DataTypes.DATE,
            allowNull : true
          },
          is_manually: { 
            type: DataTypes.STRING, 
            allowNull: true
          },
      },
      {
        tableName: "yarn_bills",
        freezeTableName: true,
        paranoid: true,
      }
    );

    yarn_bills.associate = function (models) {
        yarn_bills.belongsTo(models.yarn_orders, {
            foreignKey: "order_id",
        })
        yarn_bills.belongsTo(models.yarn_stock_company, {
            foreignKey: "yarn_stock_company_id",
        })

        yarn_bills.belongsTo(models.yarn_receive_challans, {
            foreignKey: "yarn_challan_id",
        })
        yarn_bills.belongsTo(models.users, {
            foreignKey: "created_by",
        })
        yarn_bills.belongsTo(models.users, {
            foreignKey: "supplier_company_id",
            as : "supplier"
        })
         
        yarn_bills.belongsTo(models.supplier, {
            foreignKey: "supplier_company_id",
            targetKey : "user_id",
            as : "supplier_company"
        })

        yarn_bills.belongsTo(models.companies, {
            foreignKey: "company_id",
        })

        yarn_bills.hasMany(models.yarn_bill_detail, {
            foreignKey: "bill_id",
        })
    }
  
    return yarn_bills;
  };
  