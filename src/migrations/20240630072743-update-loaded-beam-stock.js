'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('loaded_beams', 'is_job', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('loaded_beams', 'secondary_loaded_beam_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('loaded_beams', 'is_job')
    await queryInterface.removeColumn('loaded_beams', 'secondary_loaded_beam_id')
  }
};
