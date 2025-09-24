'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
   await queryInterface.addColumn('debit_notes', 'recevice_size_beam_return_id', {
    type: Sequelize.INTEGER,
    allowNull: true
   })

   await queryInterface.addColumn('debit_notes', 'receive_size_beam_id', {
    type: Sequelize.INTEGER,
    allowNull: true
   })


   // add columns in bill 

   await queryInterface.addColumn('receive_size_beam_bill', 'tcs_value', {
    type: Sequelize.FLOAT,
    allowNull: true
   })

   await queryInterface.addColumn('receive_size_beam_bill', 'tcs_amount', {
    type: Sequelize.FLOAT,
    allowNull: true
   })

   await queryInterface.addColumn('receive_size_beam_bill', 'tds_value', {
    type: Sequelize.FLOAT,
    allowNull: true
   })

   await queryInterface.addColumn('receive_size_beam_bill', 'tds_amount', {
    type: Sequelize.FLOAT,
    allowNull: true
   })
  },

  async down (queryInterface, Sequelize) {
   await queryInterface.removeColumn('debit_notes', 'recevice_size_beam_return_id')
   await queryInterface.removeColumn('debit_notes', 'receive_size_beam_id')

   await queryInterface.removeColumn('receive_size_beam_bill', 'tcs_value')
   await queryInterface.removeColumn('receive_size_beam_bill', 'tcs_amount')
   await queryInterface.removeColumn('receive_size_beam_bill', 'tds_value')
   await queryInterface.removeColumn('receive_size_beam_bill', 'tds_amount')
  }
};
