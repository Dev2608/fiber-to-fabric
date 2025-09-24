module.exports = function (sequelize, DataTypes) {
    var general_purchase_entries = sequelize.define(
      "general_purchase_entries",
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
        supplier_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        invoice_no: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        head: {
          type: DataTypes.ENUM("expenses", "fixed_asset"),
          allowNull: true,
        },
        sub_head: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        due_date: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        remark: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        is_millgine_bill: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        sub_total: {
          type: DataTypes.DECIMAL,
          allowNull: true,
        },
        discount: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        sgst_payable: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        cgst_payable: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        igst_payable : {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        tds_particular_type: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        tds_percentable: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        round_off: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        grand_total: {
          type: DataTypes.DECIMAL,
          allowNull: true,
        },
        after_tds_amount: {
          type: DataTypes.DECIMAL,
          allowNull: true,
        },
        is_passbook_added: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        main_total: {
          type: DataTypes.DECIMAL,
          allowNull: true,
        },
        main_discount: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        main_sgst: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        main_cgst: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        main_gst: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        debit_note_date: {
            type: DataTypes.DATE,
            allowNull: true,
          },
          is_paid : {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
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
        is_partial_payment : {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        paid_amount : {
          type: DataTypes.DECIMAL,
          allowNull: true
        },
        is_return : {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false
        },
        total_return_amount : {
          type: DataTypes.DECIMAL,
          allowNull: true
        }, 
        main_tcs:{
          type: DataTypes.STRING, 
          allowNull: true
        }, 
        main_tcs_amount: {
          type: DataTypes.STRING, 
          allowNull: true
        }
      },
      {
        tableName: "general_purchase_entries",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    general_purchase_entries.associate = function (models) {
      general_purchase_entries.belongsTo(models.supplier, { foreignKey: "supplier_id", targetKey: "user_id" });
      // general_purchase_entries.hasOne(models.users, { foreignKey: "created_by", targetKey: "user_id" });
      general_purchase_entries.hasMany(models.general_purchase_millgines, { foreignKey: "general_purchase_entry_id" });
      general_purchase_entries.hasMany(models.general_purchase_entry_detail, { foreignKey: "general_purchase_entry_id" });
    };
  
    return general_purchase_entries;
  };
  