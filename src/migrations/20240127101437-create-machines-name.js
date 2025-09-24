'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('machine_names', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      machine_type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('now'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('now'),
      },
    });

    // Insert data into the machine_names table
    await queryInterface.bulkInsert('machine_names', [
      { machine_type: 'other', machine_name: 'boiler' },
      { machine_type: 'other', machine_name: 'cop winding' },
      { machine_type: 'other', machine_name: 'dori' },
      { machine_type: 'other', machine_name: 'E.T.P plant' },
      { machine_type: 'other', machine_name: 'kandi' },
      { machine_type: 'other', machine_name: 'mashin' },
      { machine_type: 'other', machine_name: 'palti' },
      { machine_type: 'other', machine_name: 're-winding' },
      { machine_type: 'other', machine_name: 'ro plant' },
      { machine_type: 'other', machine_name: 'tfo' },
      { machine_type: 'other', machine_name: 'warping' },
      { machine_type: 'purchase/trading', machine_name: 'airjet' },
      { machine_type: 'purchase/trading', machine_name: 'jacquard' },
      { machine_type: 'purchase/trading', machine_name: 'looms' },
      { machine_type: 'purchase/trading', machine_name: 'rapier jacquard' },
      { machine_type: 'purchase/trading', machine_name: 'rapier looms' },
      { machine_type: 'purchase/trading', machine_name: 'waterjet' },
      { machine_type: 'production', machine_name: 'airjet' },
      { machine_type: 'production', machine_name: 'jacquard' },
      { machine_type: 'production', machine_name: 'looms' },
      { machine_type: 'production', machine_name: 'rapier jacquard' },
      { machine_type: 'production', machine_name: 'rapier looms' },
      { machine_type: 'production', machine_name: 'waterjet' },
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('machine_names');
  },
};
