'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('received_rework_taka','rework_challan_id',{
      type: Sequelize.INTEGER,
      allowNull : true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('received_rework_taka','rework_challan_id')
  }
};
