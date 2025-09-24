'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('wastage_report_tasks', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      created_by: {
        type: Sequelize.STRING,
        allowNull: true
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      status : {
        type: Sequelize.ENUM('pending','completed','in_progress'),
        defaultValue: 'pending',
        allowNull: true
      },
      user_id : {
         type: Sequelize.INTEGER,
         allowNull: true
      },
      assign_time: {
        type: Sequelize.DATE,
        allowNull: true
      },
      machine_type: {
        type: Sequelize.STRING,
        allowNull: true
      },
      floor: {
        type: Sequelize.STRING,
        allowNull: true
      },
      is_every_day_task: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      monday: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      tuesday: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      wednesday: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      thursday: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      friday: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      saturday: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      sunday: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      everyday: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      machine_id : {
         type: Sequelize.INTEGER,
         allowNull: true
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      machine_from: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      machine_to: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      comment: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      wastage: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      wastage_percent: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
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
    await queryInterface.dropTable('wastage_report_tasks');
  }
};
