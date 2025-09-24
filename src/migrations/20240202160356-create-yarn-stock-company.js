// In a migration file, e.g., 20240202000000-create-yarn-stock-company.js
'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('yarn_stock_company', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull : true
      },
      created_by : {
         type : Sequelize.INTEGER,
         allowNull : true
      },
      yarn_company_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      yarn_type: {
        type: Sequelize.STRING,
        allowNull : true
      },
      yarn_Sub_type: {
        type: Sequelize.STRING,
        allowNull : true
      },
      yarn_Sub_type_id : {
        type: Sequelize.INTEGER,
        allowNull : true
      },
      luster_type: {
        type: Sequelize.STRING,
        allowNull : true
      },
      yarn_color: {
        type: Sequelize.STRING,
        allowNull : true
      },
      yarn_count: {
        type: Sequelize.FLOAT,
        allowNull : true
      },
      yarn_denier: {
        type: Sequelize.FLOAT,
        allowNull : true
      },
      filament: {
        type: Sequelize.INTEGER,
        allowNull : true
      },
      hsn_no: {
        type: Sequelize.STRING,
        allowNull : true
      },
      avg_daily_stock: {
        type: Sequelize.FLOAT,
        allowNull : true
      },
      stock_date: {
        type: Sequelize.DATE,
        defaultValue :  Sequelize.fn('now')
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
    await queryInterface.dropTable('yarn_stock_company');
  }
};
