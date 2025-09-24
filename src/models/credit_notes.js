module.exports = (sequelize, DataTypes) => {
    const credit_notes = sequelize.define(
      "credit_notes",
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
        credit_note_number : {
          type: DataTypes.STRING,
          allowNull: true,
        },
        credit_note_type: {
          type: DataTypes.ENUM('sale','late_payment','claim', 'discount', 'other'),
          allowNull: true,
        },
        sale_challan_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        extra_tex_name : {
          type: DataTypes.STRING,
          allowNull: true,
        },
        quality_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        gray_order_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        party_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        sale_return_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        hsn_no: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        total_taka: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        total_meter: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        quantity: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        amount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        discount_value: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        discount_amount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        SGST_value: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        SGST_amount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        CGST_value: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        CGST_amount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        IGST_value: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        IGST_amount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        yarn_sale_challan_id : {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        yarn_sale_retrun_id : {
          type: DataTypes.INTEGER,  
          allowNull: true
        },
        round_off_amount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        net_amount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        net_rate: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        rate: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        tcs_value: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        tcs_amount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        invoice_no: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        particular_name: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        extra_tex_value: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        extra_tex_amount: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true,
        },
        deletedAt: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        supplier_id : {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: true,
          defaultValue: DataTypes.NOW,
        },
        updatedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          defaultValue: DataTypes.NOW,
        },
        beam_sale_return_id : {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        beam_sale_id : {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        is_partial_payment : {
          type: DataTypes.BOOLEAN,
          allowNull: true
        },
        paid_amount : {
          type: DataTypes.DECIMAL(10, 5),
          allowNull: true
        },
        is_paid : {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue : false
        },
        tds : {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true
        },
        tds_amount : {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: true
        },
        yarn_company_id : {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        bill_id : {
          type: DataTypes.INTEGER,
          allowNull: true
        },
        model : {
          type: DataTypes.STRING,
          allowNull: true
        }
      },
      {
        tableName: "credit_notes",
        freezeTableName: true,
        paranoid: true,
      }
    );

    credit_notes.associate = function (models) {
      credit_notes.belongsTo(models.companies, {
        foreignKey: "company_id",
      });

      credit_notes.belongsTo(models.users, {
        foreignKey: "created_by",
      });

      credit_notes.belongsTo(models.sale_challans, {
        foreignKey: "sale_challan_id",
      });

      credit_notes.belongsTo(models.sale_challan_return, {
        foreignKey: "sale_return_id",
      });

      credit_notes.belongsTo(models.inhouse_quality, {
        foreignKey: "quality_id",
      });
      
      credit_notes.belongsTo(models.gray_orders, {
        foreignKey: "gray_order_id",
      });

      credit_notes.belongsTo(models.parties, {
        foreignKey: "party_id",
        targetKey: "user_id",
      });

      credit_notes.belongsTo(models.supplier, {
        foreignKey: "supplier_id",
        targetKey : "user_id"
      });

      credit_notes.hasMany(models.credit_note_details, {
        foreignKey: "credit_note_id",
      });

      credit_notes.belongsTo(models.yarn_sales, {
        foreignKey: "yarn_sale_challan_id",
      })

      credit_notes.belongsTo(models.job_yarn_sale_return, {
        foreignKey: "yarn_sale_retrun_id",
      })

      credit_notes.belongsTo(models.beam_sale, {
        foreignKey: "beam_sale_id",
      })

      credit_notes.belongsTo(models.yarn_stock_company, {
        foreignKey: "yarn_company_id",
      })

      credit_notes.belongsTo(models.beam_sale_return, {
        foreignKey: "beam_sale_return_id",
      })
    };
  
    return credit_notes;
  };
  