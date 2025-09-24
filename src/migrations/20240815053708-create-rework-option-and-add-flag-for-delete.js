'use strict';

const { query } = require('express');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('job_rework_challan_details','is_rework_received',{
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false       
    })

    await queryInterface.addColumn('job_rework_challan_details','receive_rework_taka_id',{
      type: Sequelize.INTEGER,
      allowNull: true       
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('job_rework_challan_details','is_rework_received')
    await queryInterface.removeColumn('job_rework_challan_details','receive_rework_taka_id')
  }
};
