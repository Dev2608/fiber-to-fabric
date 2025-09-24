'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    
    await queryInterface.dropTable('inhouse_waraping_details');

    // Create the table
    await queryInterface.createTable('inhouse_waraping_details', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      yarn_stock_company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      tars: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      tpm: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      warping_weight: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      is_primary: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      total_weight: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      }
    });

  },

  down: async (queryInterface, Sequelize) => {
    // Drop the table
    await queryInterface.dropTable('inhouse_waraping_details');
  }
};
