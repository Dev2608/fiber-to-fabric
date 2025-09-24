'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('receive_size_beam_bill', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      receive_size_beam_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      inhouse_quality_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      invoice_number: {
        type: Sequelize.STRING,
        allowNull: false
      },
      challan_no : {
        type : Sequelize.STRING,
        allowNull : false
      },
      total_taka : {
        type : Sequelize.FLOAT,
        allowNull : false
      },
      total_meter : {
        type : Sequelize.FLOAT,
        allowNull : false
      },
      bill_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      total_kg: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      rate: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      discount_value: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      discount_amount: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      freight_value: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      freight_amount: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      SGST_value: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      SGST_amount: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      CGST_value: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      CGST_amount: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      IGST_value: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      IGST_amount: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      round_off: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      due_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      net_amount: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      bill_number: {
        type: Sequelize.STRING,
        allowNull: false
      },
      status : {
        type: Sequelize.ENUM('paid', 'unpaid'),
        allowNull: false,
        defaultValue : 'unpaid'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('receive_size_beam_bill');
  }
};
