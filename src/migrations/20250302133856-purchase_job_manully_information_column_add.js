'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn(`purchase_taka_challan`, `is_manually`, {
      type: Sequelize.STRING, 
      allowNull: true
    })
    await queryInterface.addColumn(`job_taka_challan`, `is_manually`, {
      type: Sequelize.STRING, 
      allowNull: true
    })
    await queryInterface.addColumn(`purchase_taka_bills`, `is_manually`, {
      type: Sequelize.STRING, 
      allowNull: true
    })
    await queryInterface.addColumn(`job_taka_bills`, `is_manually`, {
      type: Sequelize.STRING, 
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn(`purchase_taka_challan`, `is_manually`)
    await queryInterface.removeColumn(`job_taka_challan`, `is_manually`)
    await queryInterface.removeColumn(`purchase_taka_bills`, `is_manually`)
    await queryInterface.removeColumn(`job_taka_bills`, `is_manually`)
  }
};
