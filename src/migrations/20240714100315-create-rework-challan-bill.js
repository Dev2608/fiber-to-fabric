'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('job_rework_bill', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      invoice_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      supplier_invoice_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      job_rework_challan_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      bill_date: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      rate: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      claim: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      discount_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      discount_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      SGST_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      SGST_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      CGST_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      CGST_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      IGST_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      IGST_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      TCS_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      TCS_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      round_off_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      due_date: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      net_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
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
    await queryInterface.dropTable('job_rework_bill');
  },
};
