'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('inhouse_waraping_details', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      quality_id : {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      yarn_stock_company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      tars: {
        type: Sequelize.STRING,
        allowNull: true
      },
      tpm: {
        type: Sequelize.STRING,
        allowNull: true
      },
      warping_weight: {
        type: Sequelize.STRING,
        allowNull: true
      },
      is_primary: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      total_weight: {
        type: Sequelize.STRING,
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
    await queryInterface.dropTable('inhouse_waraping_details');
  }
};
