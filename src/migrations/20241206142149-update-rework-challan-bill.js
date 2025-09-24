'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('job_rework_bill', 'is_paid', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue : false
    })

    await queryInterface.addColumn('job_rework_bill', 'is_partial_payment', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('job_rework_bill', 'paid_amount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
      defaultValue: 0
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('job_rework_bill', 'is_paid')
    await queryInterface.removeColumn('job_rework_bill', 'is_partial_payment')
    await queryInterface.removeColumn('job_rework_bill', 'paid_amount')
  }
};
