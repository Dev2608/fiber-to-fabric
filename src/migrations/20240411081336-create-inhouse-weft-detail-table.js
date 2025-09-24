'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('inhouse_weft_details');

    // Create the table
    await queryInterface.createTable('inhouse_weft_details', {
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
      pano: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      peak: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      dobby_rpm: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      production_per_day: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      read: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      tpm: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      weft_weight: {
        type: Sequelize.FLOAT,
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
    await queryInterface.dropTable('inhouse_weft_details');
  }
};
