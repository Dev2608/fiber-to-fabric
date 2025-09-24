'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create passbook_audit table
    await queryInterface.createTable('passbook_audit', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: true,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      is_cost_per_meter: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      particular_type: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      is_withdraw: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      company_bank_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      cheque_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      cheque_date: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      voucher_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      voucher_date: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      remarks: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      is_one_way: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        defaultValue: false,
      },
      passbook_entry: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        defaultValue: false,
      },
      is_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        defaultValue: false,
      },
      balance : {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    // Create passbook_particular_type table
    await queryInterface.createTable('passbook_particular_type', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: true,
      },
      particular_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    // Add balance column to company_bank_detail table
    await queryInterface.addColumn('company_bank_details', 'balance', {
      type: Sequelize.FLOAT,
      allowNull: true,
      defaultValue: 0,
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Drop passbook_audit table
    await queryInterface.dropTable('passbook_audit');

    // Drop passbook_particular_type table
    await queryInterface.dropTable('passbook_particular_type');

    // Remove balance column from company_bank_detail table
    await queryInterface.removeColumn('company_bank_details', 'balance');
  }
};
