'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('job_yarn_sent', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      sent_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      party_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      challan_no: {
        type: Sequelize.STRING,
        allowNull: false
      },
      vehicle_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      delivery_charge: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      power_cost: {
        type: Sequelize.FLOAT,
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
    await queryInterface.dropTable('job_yarn_sent');
  }
};
