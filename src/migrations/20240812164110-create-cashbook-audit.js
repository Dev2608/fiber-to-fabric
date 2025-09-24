'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('cashbook_audit', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: false,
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
        allowNull: false,
      },
      remarks: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      is_one_way: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      is_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      _entry: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      balance: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('cashbook_audit');
  }
};
