'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('loaded_beams', 'status', {
      type: Sequelize.STRING,
      allowNull: true
    })

    await queryInterface.addColumn('loaded_beams', 'pasarela_id', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: false
    })

    await queryInterface.addColumn('loaded_beams', 'primary_warper_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('loaded_beams', 'secondary_warper_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('loaded_beams', 'status');
    await queryInterface.removeColumn('loaded_beams', 'pasarela_id');
    await queryInterface.removeColumn('loaded_beams', 'primary_warper_id');
    await queryInterface.removeColumn('loaded_beams', 'secondary_warper_id');
  }
};
