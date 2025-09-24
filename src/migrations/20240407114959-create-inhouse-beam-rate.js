'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('inhouse_beam_rate', {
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
      pasaria_rate: {
        type: Sequelize.STRING,
        allowNull: true
      },
      is_taar_pasaria_rate: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      beam_maker_primary: {
        type: Sequelize.STRING,
        allowNull: true
      },
      is_meter_beam_maker_primary: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      beam_maker_secondary: {
        type: Sequelize.STRING,
        allowNull: true
      },
      is_meter_beam_maker_secondary: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      beam_pissing_secondary: {
        type: Sequelize.STRING,
        allowNull: true
      },
      is_taar_beam_pissing_secondary: {
        type: Sequelize.BOOLEAN,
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
    await queryInterface.dropTable('inhouse_beam_rate');
  }
};
