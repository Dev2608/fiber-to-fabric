'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('job_taka_challan', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      delivery_address: {
        type: Sequelize.STRING,
        allowNull: true
      },
      gst_state: {
        type: Sequelize.STRING,
        allowNull: true
      },
      gst_in: {
        type: Sequelize.STRING,
        allowNull: true
      },
      challan_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      gray_order_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      broker_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      total_meter: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      total_weight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      total_taka: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      is_grey : {
        type: Sequelize.BOOLEAN,
        allowNull: true,
      },
      bill_status : {
        type: Sequelize.ENUM('received', 'not_received'),
        allowNull: true,
        defaultValue: 'not_received'
      },
      payment_status : {
        type: Sequelize.ENUM('paid', 'not_paid'),
        allowNull: true,
        defaultValue: 'not_paid'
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
    await queryInterface.dropTable('job_taka_challan');
  }
};
