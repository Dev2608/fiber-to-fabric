'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('machines', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      machine_type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      no_of_machines: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      no_of_employees: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      machine_name_id : {
        type : Sequelize.INTEGER,
        allowNull : true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('now'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('now'),
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('machines');
  },
};
