'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('loaded_beams', 'is_beam_stock_added', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('loaded_beams', 'is_beam_stock_added')
  }
};
