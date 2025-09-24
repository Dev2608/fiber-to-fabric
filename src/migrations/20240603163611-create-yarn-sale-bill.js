'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('yarn_sale_bills', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      is_paid: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      E_way_bill_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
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
      yarn_sale_id: {
        type: Sequelize.INTEGER,
        allowNull: true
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
      created_by: {
        type: Sequelize.INTEGER,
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
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('yarn_sale_bills');
  }
};
