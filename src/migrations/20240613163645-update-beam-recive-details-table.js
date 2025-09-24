'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('recieve_size_beam_details', 'secondary_job_beam_no', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('recieve_size_beam_details', 'secondary_receive_beam_no', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('recieve_size_beam_details', 'beam_status', {
      type: Sequelize.STRING,
      allowNull: true
    })
    await queryInterface.addColumn('job_beam_receive_details', 'secondary_job_beam_no', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('job_beam_receive_details', 'secondary_receive_beam_no', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('job_beam_receive_details', 'beam_status', {
      type: Sequelize.STRING,
      allowNull: true
    })

    await queryInterface.addColumn('job_beam_receive_details', 'is_pasarela' , {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false
    })

    await queryInterface.addColumn('recieve_size_beam_details', 'is_pasarela' , {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false
    })

  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('recieve_size_beam_details', 'secondary_job_beam_no');
    await queryInterface.removeColumn('recieve_size_beam_details', 'secondary_receive_beam_no');
    await queryInterface.removeColumn('recieve_size_beam_details', 'beam_status');
    await queryInterface.removeColumn('job_beam_receive_details', 'secondary_job_beam_no');
    await queryInterface.removeColumn('job_beam_receive_details', 'secondary_receive_beam_no');
    await queryInterface.removeColumn('job_beam_receive_details', 'beam_status');
    await queryInterface.removeColumn('job_beam_receive_details', 'is_pasarela');
    await queryInterface.removeColumn('recieve_size_beam_details', 'is_pasarela');
  }
};
