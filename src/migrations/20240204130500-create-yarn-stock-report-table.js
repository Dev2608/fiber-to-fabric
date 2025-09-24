'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('yarn_stock_reports', {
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
      yarn_company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      cartoon: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      current_stock: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      require_stock: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      lot_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      created_by: {
        type: Sequelize.STRING,
        allowNull: false
      },
      is_confirm: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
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
    await queryInterface.dropTable('yarn_stock_reports');
  }
};
