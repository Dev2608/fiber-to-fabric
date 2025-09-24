module.exports = function (sequelize, DataTypes) {
  var job_taka_challan = sequelize.define(
    "job_taka_challan",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      company_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      delivery_address: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      gst_state: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      gst_in: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      challan_no: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      gray_order_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      supplier_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      broker_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      quality_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      total_meter: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      total_weight: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
      },
      total_taka: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
      },
      is_grey: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
      bill_status: {
        type: DataTypes.ENUM("received", "not_received"),
        allowNull: true,
        defaultValue: "not_received",
      },
      payment_status: {
        type: DataTypes.ENUM("paid", "not_paid"),
        allowNull: true,
        defaultValue: "not_paid",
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
        allowNull: true,
      },
      yarn_stock_company_id: {
        type: DataTypes.STRING, 
        allowNull: true
      }
    },
    {
      tableName: "job_taka_challan",
      freezeTableName: true,
      paranoid: true,
    }
  );

  job_taka_challan.associate = (models) => {
    job_taka_challan.hasMany(models.job_challan_detail, {
      foreignKey: "taka_challan_id",
    });
    job_taka_challan.belongsTo(models.gray_orders, {
      foreignKey: "gray_order_id",
    });
    job_taka_challan.belongsTo(models.users, { foreignKey: "created_by" });
    job_taka_challan.belongsTo(models.supplier, {
      foreignKey: "supplier_id",
      targetKey: "user_id",
    });
    job_taka_challan.belongsTo(models.users, {
      foreignKey: "broker_id",
      as: "broker",
    });
    job_taka_challan.belongsTo(models.inhouse_quality, {
      foreignKey: "quality_id",
    });
    job_taka_challan.hasOne(models.job_taka_bills, {
      foreignKey: "taka_challan_id",
    });
    job_taka_challan.belongsTo(models.companies, { foreignKey: "company_id" });
    job_taka_challan.belongsTo(models.yarn_stock_company,
      { foreignKey: "yarn_stock_company_id" }
    )
  };

  return job_taka_challan;
};
