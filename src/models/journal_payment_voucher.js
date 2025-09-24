module.exports = (sequelize, DataTypes) => {
    const journal_payment_voucher = sequelize.define('journal_payment_voucher', {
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
      from_particular: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      to_particular: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      voucher_no: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      remark: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      amount : {
        type: DataTypes.FLOAT,
        allowNull: true,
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
      from_supplier_id : {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      from_party_id : {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      to_supplier_id : {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      to_party_id : {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    }, {
      tableName: 'journal_payment_voucher',
      paranoid: true,
      timestamps: true,
    });

    journal_payment_voucher.associate = (models) => {
    };
  
    return journal_payment_voucher;
  };
  