'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('non_pasarela_beams', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      machine_name : {
        type: Sequelize.STRING,
        allowNull: false
      },
      company_id : {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      created_by : {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      quality_id : {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      employee_id : {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      beam_type : {
        type: Sequelize.STRING, 
        allowNull: false
      },
      quality_group : {
        type: Sequelize.STRING, 
        allowNull: false
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    await queryInterface.createTable('non_pasarela_beam_details', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      non_pasarela_beam_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      beam_no : {
        type: Sequelize.STRING,
        allowNull: false
      },
      company_id : {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      created_by : {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      ends_or_tars: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      tpm: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      meters: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      pano: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      remark: {
        type: Sequelize.STRING,
        allowNull: true
      },
      taka: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      net_weight : {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      is_pasarela : {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      secondary_job_beam_no : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      secondary_receive_beam_no : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      beam_status : {
        type: Sequelize.STRING,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('non_pasarela_beams');
    await queryInterface.dropTable('non_pasarela_beam_details');
  }
};
