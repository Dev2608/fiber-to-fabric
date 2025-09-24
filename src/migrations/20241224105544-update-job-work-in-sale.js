'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('job_work_bills', 'is_partial_payment', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    queryInterface.addColumn('job_work_bills', 'paid_amount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    })

    queryInterface.addColumn('job_work_bills', 'interest_amount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    })

    queryInterface.addColumn('job_work_bills', 'interest_paid_date', {
      type: Sequelize.DATE,
      allowNull: true,
    })
  },

  async down (queryInterface, Sequelize) {
     await queryInterface.removeColumn('job_work_bills', 'is_partial_payment')

     await queryInterface.removeColumn('job_work_bills', 'paid_amount')

     await queryInterface.removeColumn('job_work_bills', 'interest_amount')

     await queryInterface.removeColumn('job_work_bills', 'interest_paid_date')
  }
};
