'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('inhouse_production', 'last_taka_no', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: false
    })

    await queryInterface.addColumn('job_beam_receive_details', 'last_beam_no', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: false
    })

    await queryInterface.addColumn('recieve_size_beam_details', 'last_beam_no', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: false
    })

    await queryInterface.addColumn('non_pasarela_beam_details', 'last_beam_no', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: false
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('inhouse_production', 'last_taka_no')
    await queryInterface.removeColumn('job_beam_receive_details', 'last_beam_no')
    await queryInterface.removeColumn('recieve_size_beam_details', 'last_beam_no')
    await queryInterface.removeColumn('non_pasarela_beam_details', 'last_beam_no')
  }
};
