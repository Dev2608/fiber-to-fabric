'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('opening_production', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      deliver_address: {
        type: Sequelize.STRING,
        allowNull: true
      },
      order_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      vehicle_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      challan_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      customer_gst: {
        type: Sequelize.STRING,
        allowNull: true
      },
      taka_no: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      meter: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      weight: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      machine_no: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      status : {
        type : Sequelize.STRING,
        allowNull: true
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW
      },
      deletedAt : {
        type : Sequelize.DATE,
        allowNull : true
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('opening_production');
  }
};
