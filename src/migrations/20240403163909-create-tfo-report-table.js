'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('daily_tfo_reports', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      machine_name : {
        type: Sequelize.STRING,
        allowNull: false
      },
      company_id : {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      create_by : {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      machine_no: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      motor_type: {
        type: Sequelize.ENUM('up', 'down'),
        allowNull: false
      },
      yarn_stock_company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      total_cops: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      per_cops_weight: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      total_cops_weight: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      yarn_type: {
        type: Sequelize.ENUM('s','z'),
        allowNull: false
      },
      load_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      task_description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      tpm: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('daily_tfo_reports');
  }
};
