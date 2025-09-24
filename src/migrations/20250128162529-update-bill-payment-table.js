'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('bill_payments', 'tds_net_amount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('bill_payments', 'tds_net_amount')
  }
};
