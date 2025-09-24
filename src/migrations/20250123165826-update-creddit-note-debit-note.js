'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('credit_notes', 'bill_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('credit_notes', 'model', {
      type: Sequelize.STRING,
      allowNull: true
    })

    await queryInterface.addColumn('debit_notes', 'invoice_no', {
      type: Sequelize.STRING,
      allowNull: true
    })

    await queryInterface.addColumn('debit_notes', 'bill_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('credit_notes', 'bill_id')
    await queryInterface.removeColumn('credit_notes', 'model')

    await queryInterface.removeColumn('debit_notes', 'invoice_no')
    await queryInterface.removeColumn('debit_notes', 'bill_id')
  }
};
