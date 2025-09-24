'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Drop the table if it exists
    await queryInterface.dropTable('non_pasarela_beam_details', { force: true });

    // Create the table with allowNull: true for all fields
    await queryInterface.createTable('non_pasarela_beam_details', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      non_pasarela_beam_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      beam_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      ends_or_tars: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      tpm: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      meters: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      pano: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      remark: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      taka: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      net_weight: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      is_pasarela: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
      },
      secondary_job_beam_no: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      secondary_receive_beam_no: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      beam_status: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW,
      },
    });
  },

  async down(queryInterface, Sequelize) {
    // Drop the table
    await queryInterface.dropTable('non_pasarela_beam_details');
  }
};
