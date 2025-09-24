module.exports = function (sequelize, DataTypes) {
    var sale_challan_bills = sequelize.define(
      "sale_challan_bills",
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
        e_way_bill_no: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        sale_challan_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        rate: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        amount: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        discount_value: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        discount_amount: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        SGST_value: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        SGST_amount: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        CGST_value: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        CGST_amount: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        IGST_value: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        IGST_amount: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        TCS_value: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        TCS_amount: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        round_off_amount: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        day_date: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        net_amount: {
          type: DataTypes.FLOAT,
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
        deletedAt: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        tableName: "sale_challan_bills",
        freezeTableName: true,
        paranoid: true,
      }
    );
  
    return sale_challan_bills;
  };
  