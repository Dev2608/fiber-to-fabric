'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create the job_beam_sent table
    await queryInterface.createTable('job_beam_sent', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      vehicle_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      challan_no: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      deletedAt : {
        type : Sequelize.DATE,
        allowNull : true
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      quality_group: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      beam_type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      delivery_charge: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
      power_cost_per_meter: {
        type: Sequelize.FLOAT,
        allowNull: false,
      },
    });

    // Create the job_beam_sent_detail table
    await queryInterface.createTable('job_beam_sent_detail', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      beam_load_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      job_beam_sent_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      deletedAt : {
        type : Sequelize.DATE,
        allowNull : true
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    // Create the job_beam_sent_warp_deniers table
    await queryInterface.createTable('job_beam_sent_warp_deniers', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      inhouse_warp_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      job_beam_sent_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      deletedAt : {
        type : Sequelize.DATE,
        allowNull : true
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('job_beam_sent_warp_deniers');
    await queryInterface.dropTable('job_beam_sent_detail');
    await queryInterface.dropTable('job_beam_sent');
  }
};
