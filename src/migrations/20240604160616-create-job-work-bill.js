'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('job_work_bills', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      is_paid: {
        allowNull: true,
        type: Sequelize.BOOLEAN,
      },
      E_way_bill_no: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      company_id: {
        allowNull: true,
        type: Sequelize.INTEGER,
      },
      invoice_no: {
        allowNull: true,
        type: Sequelize.STRING,
      },
      bill_date: {
        allowNull: true,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      due_date: {
        allowNull: true,
        type: Sequelize.DATE,
      },
      job_work_id: {
        allowNull: true,
        type: Sequelize.INTEGER,
      },
      discount_value: {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      discount_amount: {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      SGST_value: {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      SGST_amount: {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      CGST_value: {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      CGST_amount: {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      IGST_value: {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      IGST_amount: {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      round_off_amount: {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      net_amount: {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      net_rate: {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      amount : {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      rate : {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      created_by: {
        allowNull: true,
        type: Sequelize.INTEGER,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('job_work_bills');
  },
};
