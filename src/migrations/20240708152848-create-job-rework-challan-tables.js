'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('job_rework_challan', {
      id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      option: {
        type: Sequelize.STRING,
        allowNull: true
      },
      challan_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      vehicle_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      total_taka: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      total_meter: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      taka_receive_meter: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      bill_status : {
        type: Sequelize.STRING,
        allowNull: true,
      },
      is_paid : {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    await queryInterface.createTable('job_rework_challan_details', {
      id: {
        type: Sequelize.BIGINT,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
      },
      job_rework_challan_id: {
        type: Sequelize.BIGINT,
        allowNull: true
      },
      index: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      taka_no: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      meter: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      received_meter: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      received_weight: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      short: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('job_rework_challan_details');
    await queryInterface.dropTable('job_rework_challan');
  }
};
