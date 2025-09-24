'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('job_gray_sale_bill', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      order_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      party_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      broker_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      invoice_no: {
        type: Sequelize.STRING,
        allowNull: false
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      total_taka: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      total_meter: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      rate: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      net_amount: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      due_days: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      hsn_no : {
        type: Sequelize.STRING,
        allowNull: false
      },
      is_paid: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      is_gray: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      discount_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      discount_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      SGST_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      SGST_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      CGST_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      CGST_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      IGST_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      IGST_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      round_off_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      net_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      net_rate : {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      amount : {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
      },
      rate : {
        allowNull: true,
        type: Sequelize.DECIMAL(10, 2),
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
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('job_gray_sale_bill');
  }
};
