'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('bill_payment_detail', 'paid_amount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('bill_payment_detail', 'paid_amount')
  }
};
