'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('journal_payment_voucher', 'from_party_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    })

    await queryInterface.addColumn('journal_payment_voucher', 'from_supplier_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    })

    await queryInterface.addColumn('journal_payment_voucher', 'to_party_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    })

    await queryInterface.addColumn('journal_payment_voucher', 'to_supplier_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
     await queryInterface.removeColumn('journal_payment_voucher', 'from_party_id')
     await queryInterface.removeColumn('journal_payment_voucher', 'from_supplier_id')
     await queryInterface.removeColumn('journal_payment_voucher', 'to_party_id')
     await queryInterface.removeColumn('journal_payment_voucher', 'to_supplier_id')
  }
};
