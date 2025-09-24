'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('debit_notes', 'yarn_return_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('debit_notes', 'yarn_receive_challan_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('debit_notes', 'purchase_return_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('debit_notes', 'purchase_challan_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
     await queryInterface.removeColumn('debit_notes', 'yarn_return_id')
     await queryInterface.removeColumn('debit_notes', 'yarn_receive_challan_id')
     await queryInterface.removeColumn('debit_notes', 'purchase_return_id')
     await queryInterface.removeColumn('debit_notes', 'purchase_challan_id')
  }
};
