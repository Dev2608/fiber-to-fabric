'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('gray_orders', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      order_type: {
        type: Sequelize.ENUM('taka(inhouse)', 'purchase/trading', 'job'),
        allowNull: false,
        defaultValue: 'taka(inhouse)'
      },
      broker_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      party_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      order_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      order_no: {
        type: Sequelize.STRING,
        allowNull: false
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      party_notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      order_count_in: {
        type: Sequelize.ENUM('taka', 'meter', 'lot'),
        allowNull: true
      },
      weight: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      total_taka: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      rate: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      total_amount: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      total_lot: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      total_meter: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      amount: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      credit_days: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      delivered_taka: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      delivered_meter: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      pending_taka: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      pending_meter: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('pending', 'cancel', 'complete'),
        allowNull: true,
        defaultValue: 'pending'
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('gray_orders');
  }
};
