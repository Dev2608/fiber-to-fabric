'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('sale_challan_bills', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      e_way_bill_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      sale_challan_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      rate: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      discount_value: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      discount_amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      SGST_value: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      SGST_amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      CGST_value: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      CGST_amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      IGST_value: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      IGST_amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      TCS_value: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      TCS_amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      round_off_amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      day_date: {
        type: Sequelize.DATEONLY,
        allowNull: true,
      },
      net_amount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('sale_challan_bills');
  }
};
