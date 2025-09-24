'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
     await queryInterface.addColumn('purchase_taka_bills', 'is_partial_payment', {
       type: Sequelize.BOOLEAN,
       allowNull: true,
       defaultValue: false
     })

     await queryInterface.addColumn('purchase_taka_bills', 'paid_amount', {
       type: Sequelize.DECIMAL(10, 2),
       allowNull: true,
       defaultValue: 0
     })

     await queryInterface.addColumn('yarn_bills', 'is_partial_payment', {
       type: Sequelize.BOOLEAN,
       allowNull: true,
       defaultValue: false
     })

     await queryInterface.addColumn('yarn_bills', 'paid_amount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: 0
    })

     await queryInterface.addColumn('receive_size_beam_bill', 'is_partial_payment', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('receive_size_beam_bill', 'paid_amount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: 0
    })

    await queryInterface.addColumn('beam_sale_bill', 'is_partial_payment', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('beam_sale_bill', 'paid_amount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: 0
    })
  
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('purchase_taka_bills', 'is_partial_payment')
    await queryInterface.removeColumn('yarn_bills', 'is_partial_payment')
    await queryInterface.removeColumn('receive_size_beam_bill', 'is_partial_payment')
    await queryInterface.removeColumn('beam_sale_bill', 'is_partial_payment')
    await queryInterface.removeColumn('purchase_taka_bills', 'paid_amount')
    await queryInterface.removeColumn('yarn_bills', 'paid_amount')
    await queryInterface.removeColumn('receive_size_beam_bill', 'paid_amount')
    await queryInterface.removeColumn('beam_sale_bill', 'paid_amount')
  }
};
