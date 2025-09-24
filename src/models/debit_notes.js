module.exports = (sequelize, DataTypes) => {
    const debit_notes = sequelize.define(
      "debit_notes",
      {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
          },
          company_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          created_by: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          supplier_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          model: {
            type: DataTypes.STRING,
            allowNull: true
          },
          debit_note_number: {
            type: DataTypes.STRING,
            allowNull: true
          },
          debit_note_type: {
            type: DataTypes.STRING,
            allowNull: true
          },
          sale_challan_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          quality_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          gray_order_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          party_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          return_id: {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          total_taka: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          total_meter: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          discount_value: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          discount_amount: {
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
          net_rate: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          tcs_value: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          tcs_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          extra_tex_value: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          extra_tex_name : {
            type: DataTypes.STRING,
            allowNull: true
          },
          extra_tex_amount: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          deletedAt: {
            type: DataTypes.DATE,
            allowNull: true
          },
          createdAt: {
            type: DataTypes.DATE,
            allowNull: true
          },
          updatedAt: {
            type: DataTypes.DATE,
            allowNull: true
          },
          yarn_return_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          yarn_receive_challan_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          purchase_return_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          purchase_challan_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          hsn_no : {
            type: DataTypes.STRING,
            allowNull: true
          },
          is_partial_payment : {
            type: DataTypes.BOOLEAN,
            allowNull: true
          },
          paid_amount : {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          is_paid : {
            type: DataTypes.BOOLEAN,
            allowNull: true,
            defaultValue : false
          },
          amount : {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true
          },
          recevice_size_beam_return_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          receive_size_beam_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          yarn_company_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          },
          invoice_no : {
            type: DataTypes.STRING,
            allowNull: true
          },
          bill_id : {
            type: DataTypes.INTEGER,
            allowNull: true
          }, 
          particular_name: {
            type: DataTypes.STRING,
            allowNull: true
          }
      },
      {
        tableName: "debit_notes",
        freezeTableName: true,
        paranoid: true,
      }
    );

    debit_notes.associate = function (models) {
      debit_notes.belongsTo(models.companies, {
        foreignKey: "company_id",
      });

      debit_notes.belongsTo(models.users, {
        foreignKey: "created_by",
      });

      debit_notes.belongsTo(models.sale_challans, {
        foreignKey: "sale_challan_id",
      });

      debit_notes.belongsTo(models.inhouse_quality, {
        foreignKey: "quality_id",
      });
      
      debit_notes.belongsTo(models.gray_orders, {
        foreignKey: "gray_order_id",
      });

      debit_notes.belongsTo(models.parties, {
        foreignKey: "party_id",
        targetKey: "user_id",
      });

      debit_notes.belongsTo(models.supplier, {
        foreignKey: "supplier_id",
        targetKey: "user_id",
      })

      debit_notes.hasMany(models.debit_note_details, {
        foreignKey: "debit_note_id",
      });

      debit_notes.belongsTo(models.yarn_challan_return, {
        foreignKey: "yarn_return_id",
      });

      debit_notes.belongsTo(models.yarn_receive_challans, {
        foreignKey: "yarn_receive_challan_id",
      });

      debit_notes.belongsTo(models.purchased_return, {
        foreignKey: "purchase_return_id",
      });

      debit_notes.belongsTo(models.purchase_taka_challan, {
        foreignKey: "purchase_challan_id",
      });

      debit_notes.belongsTo(models.yarn_stock_company, {
        foreignKey: "yarn_company_id",
      })

      debit_notes.belongsTo(models.recevice_size_beam_return, {
        foreignKey: "recevice_size_beam_return_id",
      })
    };
  
    return debit_notes;
  };
  