module.exports = (sequelize, DataTypes) => {
    const payment_contract = sequelize.define('payment_contract', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: true,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      company_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      bank_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      bank_balance: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      from_remark: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      is_transfer_to_company: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
      },
      to_company_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      to_bank_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      to_bank_balance: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      sent_amount: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      to_remark: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      company_partner_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: DataTypes.NOW,
      },
      passbook_audit_id : {
        type: DataTypes.INTEGER,
        allowNull: true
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
    }, {
      tableName: 'payment_contract',
      paranoid: true, // Enables soft deletion
      timestamps: true, // Adds createdAt and updatedAt columns
    });
  
    return payment_contract;
  };
  