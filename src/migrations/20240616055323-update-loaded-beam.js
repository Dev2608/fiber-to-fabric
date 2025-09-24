'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.changeColumn('loaded_beams', 'beam_type', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.changeColumn('loaded_beams', 'beam_type', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
  }
};
