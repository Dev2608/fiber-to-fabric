'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('winding_drops_reports', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      report_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      yarn_stock_company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      company_id : {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      created_by : {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      cartoon_open: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      cops: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      weight: {
        type: Sequelize.DECIMAL(10, 4), // Total 10 digits with 4 decimal places
        allowNull: false
      },
      total_weight: {
        type: Sequelize.DECIMAL(10, 4), // Total 10 digits with 4 decimal places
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
    await queryInterface.dropTable('winding_drops_reports');
  }
};
