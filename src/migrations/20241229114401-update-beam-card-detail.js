'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
     await queryInterface.addColumn('non_pasarela_beam_details', 'warper_user_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.addColumn('loaded_beams', 'warper_user_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    })

    await queryInterface.addColumn('non_pasarela_beam_details', 'pasarela_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    })

    await queryInterface.addColumn('loaded_beams', 'pissing_user_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    })

    await queryInterface.addColumn('loaded_beams', 'is_pissing', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('non_pasarela_beam_details', 'warper_user_id');
    await queryInterface.removeColumn('loaded_beams', 'warper_user_id');
    await queryInterface.removeColumn('non_pasarela_beam_details', 'pasarela_id');
    await queryInterface.removeColumn('loaded_beams', 'pissing_user_id');
    await queryInterface.removeColumn('loaded_beams', 'is_pissing');
  }
};
