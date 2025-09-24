'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('size_beam_orders', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      order_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      machine_type: {
        type: Sequelize.STRING,
        allowNull: false
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      supplier_company: {
        type: Sequelize.STRING,
        allowNull: false
      },
      yarn_stock_company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      purchased_to_company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      order_no: {
        type: Sequelize.STRING,
        allowNull: false
      },
      rate_per_kg: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      credit_day: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      created_by: {
        type: Sequelize.STRING,
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM("PENDING", "DELIVERED", "CANCELED", "FINISHED"),
        allowNull: false,
        defaultValue: "PENDING"
      },
      print_challan_status: {
        type: Sequelize.ENUM("PENDING", "PRINTED", "CANCELED"),
        allowNull: false,
        defaultValue: "PENDING"
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('size_beam_orders');
  }
};
