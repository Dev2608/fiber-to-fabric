'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('check_taka_reports', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      report_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      company_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      employee_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      employee_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      machine_no: {
        type: Sequelize.STRING,
        allowNull: false
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      taka_no: {
        type: Sequelize.STRING,
        allowNull: false
      },
      problem: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      fault: {
        type: Sequelize.TEXT,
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
    await queryInterface.dropTable('check_taka_reports');
  }
};
