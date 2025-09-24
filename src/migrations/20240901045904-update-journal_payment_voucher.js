'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('journal_payment_voucher', 'amount', {
      type: Sequelize.FLOAT,
      allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('journal_payment_voucher', 'amount')
  }
};
