'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('yarn_bills', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      is_paid: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      order_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      receive_quantity: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      yarn_stock_company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      supplier_company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      invoice_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      bill_date: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW
      },
      due_date: {
        type: Sequelize.DATE,
        allowNull: true
      },
      yarn_challan_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      freight_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      freight_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      is_discount: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      discount_brokerage_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      discount_brokerage_amount: {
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
      TDS_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      after_TDS_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      quantity_rate: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      quantity_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      TCS_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      TCS_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('yarn_bills');
  }
};
