'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if the table exists
    
      await queryInterface.dropTable('inhouse_production_type');
    

    // Create the table
    await queryInterface.createTable('inhouse_production_type', {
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
      production_type: {
        type: Sequelize.ENUM('taka(in house)', 'purchase/trading', 'job'),
        allowNull: false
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
    await queryInterface.dropTable('inhouse_production_type');
  }
};
