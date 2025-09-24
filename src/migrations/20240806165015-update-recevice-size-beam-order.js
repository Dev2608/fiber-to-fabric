'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('recieve_size_beam_details', 'able_to_modify', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true
    })

    await queryInterface.addColumn('job_beam_receive_details', 'able_to_modify', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true
    })
    
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('recieve_size_beam_details', 'able_to_modify')
    await queryInterface.removeColumn('job_beam_receive_details', 'able_to_modify')
  }
};
