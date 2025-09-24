module.exports = function (sequelize, DataTypes) {
    var sale_challans = sequelize.define(
      "sale_challans",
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
        created_by: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        customer_gst_state: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        is_gray: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        challan_type: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        challan_no: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        pending_meter: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        pending_weight: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        pending_taka: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        company_gst_state: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        delivery_address: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        gray_order_id: {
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
        vehicle_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        supplier_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        total_weight: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        total_taka: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        total_meter: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        delivery_note: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        bill_status : {
            type: DataTypes.ENUM('pending', 'received'),
            allowNull: true,
            defaultValue: 'pending'
          },
        is_paid : {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue: false
          },
          party_id : {
            type: DataTypes.INTEGER,
            allowNull: true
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
        tableName: "sale_challans",
        freezeTableName: true,
        paranoid: true,
      }
    );
    sale_challans.associate = function (models) {
      sale_challans.hasMany(models.sale_challan_details, {
        foreignKey: "sale_challan_id"
      });

      sale_challans.hasMany(models.sale_challan_types, {
        foreignKey: "sale_challan_id"
      });

      sale_challans.belongsTo(models.users, {
        foreignKey: "created_by",
      });

      sale_challans.belongsTo(models.users, {
        foreignKey: "broker_id",
        as : "broker"
      });

      sale_challans.belongsTo(models.users, {
        foreignKey: "vehicle_id",
        as : "vehicle"
      });

      sale_challans.belongsTo(models.inhouse_quality, {
        foreignKey: "quality_id",
      });

      sale_challans.belongsTo(models.gray_orders, {
        foreignKey: "gray_order_id"
      });

      sale_challans.belongsTo(models.supplier, {
        foreignKey: "supplier_id",
        targetKey: "user_id",
      });

      sale_challans.belongsTo(models.users, {
        foreignKey: "party_id",
        as : "party"
      });

      sale_challans.hasOne(models.sale_bills, {
        foreignKey: "sale_challan_id"
      });

      sale_challans.belongsTo(models.companies, {
        foreignKey: "company_id"
      })
      
    };

    return sale_challans;
  };
  