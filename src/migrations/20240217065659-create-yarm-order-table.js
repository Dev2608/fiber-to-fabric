'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('yarn_orders', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      order_type: {
        type: Sequelize.STRING,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      yarn_stock_company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      order_no: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      lot_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      rate: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      freight: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      credit_days: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      yarn_grade: {
        type: Sequelize.STRING,
        allowNull: true
      },
      approx_amount: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      remark: {
        type: Sequelize.STRING,
        allowNull: true
      },
      quantity: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      delivered_quantity: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      pending_quantity: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      approx_cartoon: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      delivered_cartoon: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      pending_cartoon: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      pending_kg: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM("PENDING", "DELIVERED", "CANCELED", "FINISHED"),
        allowNull: true,
        defaultValue : "PENDING" 
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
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
    await queryInterface.dropTable('yarn_orders');
  }
};
