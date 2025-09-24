'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    
    await queryInterface.dropTable('inhouse_beam_rate');
    

    // Create the table
    await queryInterface.createTable('inhouse_beam_rate', {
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
      pasaria_rate: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      is_taar_pasaria_rate: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      beam_maker_primary: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      is_meter_beam_maker_primary: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      beam_maker_secondary: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      is_meter_beam_maker_secondary: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      beam_pissing_secondary: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      is_taar_beam_pissing_secondary: {
        type: Sequelize.BOOLEAN,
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
    await queryInterface.dropTable('inhouse_beam_rate');
  }
};
