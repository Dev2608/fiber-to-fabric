module.exports = function (sequelize, DataTypes) {
  var receive_size_beam_bill = sequelize.define(
    "receive_size_beam_bill",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      company_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      is_partial_payment: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      paid_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true
      },
      receive_size_beam_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      invoice_number: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      bill_date: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      total_kg: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      rate: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      amount: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      supplier_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      inhouse_quality_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      discount_value: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      discount_amount: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      freight_value: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      freight_amount: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      SGST_value: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      SGST_amount: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      CGST_value: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      CGST_amount: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      IGST_value: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      IGST_amount: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      round_off: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      due_date: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      net_amount: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      bill_number: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("paid", "unpaid"),
        allowNull: false,
        defaultValue: "unpaid",
      },
      challan_no: {
        type: DataTypes.STRING,
        allowNull: true
      },
      total_taka: {
        type: DataTypes.FLOAT,
        allowNull: true
      },
      total_meter: {
        type: DataTypes.FLOAT,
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
      tcs_value : {
        type: DataTypes.FLOAT,
        allowNull: false
      },
      tcs_amount : {
        type: DataTypes.FLOAT,
        allowNull: false
      },
      tds_value : {
        type: DataTypes.FLOAT,
        allowNull: false
      },
      tds_amount : {
        type: DataTypes.FLOAT,
        allowNull: false
      }
    },
    {
      tableName: "receive_size_beam_bill",
      freezeTableName: true,
      paranoid: true,
    }
  );

  receive_size_beam_bill.associate = function (models) {
    receive_size_beam_bill.belongsTo(models.receive_size_beam, {
      foreignKey: "receive_size_beam_id",
    });

    receive_size_beam_bill.hasOne(models.supplier, {
      foreignKey: "user_id", sourceKey: "supplier_id"
    });

    receive_size_beam_bill.belongsTo(models.inhouse_quality, {
      foreignKey: "inhouse_quality_id",
    });

    receive_size_beam_bill.belongsTo(models.companies, {
      foreignKey: "company_id",
    });
  };

  return receive_size_beam_bill;
};
