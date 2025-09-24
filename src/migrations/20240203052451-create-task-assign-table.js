// In a migration file, e.g., 20240203000000-create-task-assignment.js
'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('task_assignments', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      assign_by : {
        type : Sequelize.INTEGER,
        allowNull : false
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      is_every_day_task: {
        type: Sequelize.BOOLEAN,
        allowNull: false
      },
      monday: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      tuesday: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      wednesday: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      thursday: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      friday: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      saturday: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      sunday: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      everyday: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      task_detail: {
        type: Sequelize.STRING,
        allowNull: false
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('now')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('now')
      }
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('task_assignments');
  }
};
