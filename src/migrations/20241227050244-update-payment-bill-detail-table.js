'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('bill_payment_detail', 'passbook_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('bill_payment_detail', 'cashbook_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('passbook_audit', 'is_bill_created', {
      type: Sequelize.BOOLEAN,
      allowNull: true
    })

    await queryInterface.addColumn('cashbook_audit', 'is_bill_created', {
      type: Sequelize.BOOLEAN,
      allowNull: true
    })

  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('bill_payment_detail', 'passbook_id')
    await queryInterface.removeColumn('bill_payment_detail', 'cashbook_id')

    await queryInterface.removeColumn('passbook_audit', 'is_bill_created')
    await queryInterface.removeColumn('cashbook_audit', 'is_bill_created')
  }
};
