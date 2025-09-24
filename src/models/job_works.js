module.exports = function (sequelize, DataTypes) {
    var job_works = sequelize.define(
      "job_works",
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
        hsn_no: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        quantity: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        deletedAt : {
          type : DataTypes.DATE,
          allowNull : true
        },
        kg: {
          type: DataTypes.FLOAT,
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
        notes: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        bill_status: {
          type: DataTypes.ENUM("pending", "confirmed"),
          allowNull: true,
          defaultValue: "pending",
        },
        yarn_company_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        is_gray: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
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
        metadata : {
          type : DataTypes.TEXT,
          allowNull : true
        }
      },
      {
        tableName: "job_works",
        freezeTableName: true,
        paranoid: true,
      }
    );

    job_works.associate = function (models) {
        job_works.belongsTo(models.supplier, {
          foreignKey: "supplier_id",
          targetKey: "user_id",
        });
  
        job_works.belongsTo(models.users, {
          foreignKey: "vehicle_id",
          targetKey: "id",
          as : "vehicle"
        });
  
        job_works.belongsTo(models.yarn_stock_company, {
          foreignKey: "yarn_company_id",
        });
  
        job_works.belongsTo(models.companies, {
          foreignKey: "company_id",
        });
  
        job_works.belongsTo(models.users, {
          foreignKey: "created_by",
        });

      job_works.hasOne(models.job_work_bills, {
          foreignKey: "job_work_id",
        })
      }
  
    return job_works;
  };
  