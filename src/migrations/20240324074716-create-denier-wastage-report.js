'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('denier_wise_wastage_reports', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      report_date: {
        allowNull: false,
        type: Sequelize.DATE
      },
      machine_id: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
      yarn_stock_company_id: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
      wastage: {
        allowNull: false,
        type: Sequelize.FLOAT
      },
      notes: {
        type: Sequelize.STRING,
        allowNull: true
      },
      company_id: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
      created_by: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('denier_wise_wastage_reports');
  }
};
