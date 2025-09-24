'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('job_yarn_sent_details', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      job_yarn_sent_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      yarn_company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      current_stock: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      cartoon: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      kg: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      remaining_stock: {
        type: Sequelize.FLOAT,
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
    await queryInterface.dropTable('job_yarn_sent_details');
  }
};
