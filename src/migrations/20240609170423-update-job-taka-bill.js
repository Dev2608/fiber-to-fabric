'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('job_taka_bills', 'rate', {
      type: Sequelize.FLOAT,
    })

    await queryInterface.addColumn('job_taka_bills', 'amount', {
      type: Sequelize.FLOAT
    })

    await queryInterface.addColumn('purchase_taka_bills', 'rate', {
      type: Sequelize.FLOAT,
    })

    await queryInterface.addColumn('purchase_taka_bills', 'amount', {
      type: Sequelize.FLOAT
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('job_taka_bills', 'rate')
    await queryInterface.removeColumn('job_taka_bills', 'amount')
    await queryInterface.removeColumn('purchase_taka_bills', 'rate')
    await queryInterface.removeColumn('purchase_taka_bills', 'amount')
  }
};
