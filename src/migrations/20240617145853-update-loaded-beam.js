'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('loaded_beams', 'pending_meter', {
      type: Sequelize.FLOAT,
      allowNull: true 
    })

    await queryInterface.addColumn('loaded_beams', 'shortage', {
      type: Sequelize.FLOAT,
      allowNull: true 
    })

    await queryInterface.addColumn('loaded_beams', 'is_completed', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('loaded_beams', 'pending_meter');
    await queryInterface.removeColumn('loaded_beams', 'shortage');
  }
};
