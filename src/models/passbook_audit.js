module.exports = (sequelize, DataTypes) => {
    const passbook_audit = sequelize.define('passbook_audit', {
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
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      is_cost_per_meter: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      particular_type: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      is_withdraw: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      company_bank_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      cheque_no: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      cheque_date: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      voucher_no: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      voucher_date: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      amount: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      remarks: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      is_one_way: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        defaultValue: false,
      },
      passbook_entry: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      is_reverted : {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      able_to_revert : {
        type: DataTypes.BOOLEAN,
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
      balance: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      is_manually_created : {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      },
      advance_salary_report_id : {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      is_bill_created : {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      },
      is_confirm : {
        type: DataTypes.BOOLEAN,
        defaultValue: false
      },
      supplier_id : {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      party_id : {
        type: DataTypes.INTEGER,
        allowNull: true
      },

    }, {
      tableName: 'passbook_audit',
      paranoid: true,
      timestamps: true,
    });

    passbook_audit.associate = (models) => {
      passbook_audit.belongsTo(models.company_bank_details, {
        foreignKey: "company_bank_id",
        targetKey: "id",
      });

      passbook_audit.belongsTo(models.users, {
        foreignKey: "created_by",
        targetKey: "id",
      });

      passbook_audit.hasOne(models.bill_payment_detail, {
        foreignKey: "passbook_id",
        targetKey: "id"
      })
    };
  
    return passbook_audit;
  };
  