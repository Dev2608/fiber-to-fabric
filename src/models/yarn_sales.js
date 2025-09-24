module.exports = function (sequelize, DataTypes) {
    var yarn_sales = sequelize.define(
      "yarn_sales",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        supplier_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        challan_no: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        vehicle_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        yarn_company_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        company_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        bill_status: {
          type: DataTypes.ENUM("pending", "confirmed"),
          allowNull: true,
          defaultValue: "pending",
        },
        cartoon: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        kg: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        deletedAt : {
          type : DataTypes.DATE,
          allowNull : true
        },
        is_return : {
          type : DataTypes.BOOLEAN,
          allowNull : false,
          defaultValue : false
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
        is_delivery : {
          type : DataTypes.BOOLEAN,
          allowNull : false,
          defaultValue : false
        },
        delivery_date : {
          type : DataTypes.DATE,
          allowNull : true
        },
        is_manually: { 
          type: DataTypes.STRING, 
          allowNull: true
        }, 
        metadata : {
          type : DataTypes.TEXT,
          allowNull : true
        }
      },
      {
        tableName: "yarn_sales",
        freezeTableName: true,
        paranoid: true,
      }
    );

    yarn_sales.associate = function (models) {
      yarn_sales.belongsTo(models.supplier, {
        foreignKey: "supplier_id",
        targetKey: "user_id",
      });

      yarn_sales.belongsTo(models.users, {
        foreignKey: "vehicle_id",
        targetKey: "id",
        as : "vehicle"
      });

      yarn_sales.belongsTo(models.yarn_stock_company, {
        foreignKey: "yarn_company_id",
      });

      yarn_sales.belongsTo(models.companies, {
        foreignKey: "company_id",
      });

      yarn_sales.belongsTo(models.users, {
        foreignKey: "created_by",
      });

      yarn_sales.hasOne(models.yarn_sale_bills, {
        foreignKey: "yarn_sale_id",
      });

      yarn_sales.hasOne(models.job_yarn_sale_return, {
        foreignKey: "yarn_sale_id",
      });

    }

  
    return yarn_sales;
  };
  