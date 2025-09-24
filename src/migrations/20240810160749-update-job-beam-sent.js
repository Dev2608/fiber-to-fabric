'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('job_beam_sent', 'total_meter', {
      type: Sequelize.FLOAT,
      allowNull: true
    })

    await queryInterface.addColumn('job_beam_sent', 'total_weight', {
      type: Sequelize.FLOAT,
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('job_beam_sent', 'total_meter')
    await queryInterface.removeColumn('job_beam_sent', 'total_weight')
  }
};
