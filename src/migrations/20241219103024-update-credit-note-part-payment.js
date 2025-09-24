'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('credit_notes', 'is_partial_payment', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('credit_notes', 'paid_amount', {
      type: Sequelize.FLOAT,
      allowNull: true
    })

    await queryInterface.addColumn('credit_notes', 'is_paid', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('credit_notes', 'tds', {
      type: Sequelize.FLOAT,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('credit_notes', 'tds_amount', {
      type: Sequelize.FLOAT,
      allowNull: true,
      defaultValue: false
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('credit_notes', 'is_partial_payment')
    await queryInterface.removeColumn('credit_notes', 'paid_amount')
    await queryInterface.removeColumn('debit_notes', 'is_paid')
    await queryInterface.removeColumn('debit_notes', 'tds')
    await queryInterface.removeColumn('debit_notes', 'tds_amount')
  }
};
