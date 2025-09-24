'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('bill_interest_paid_audit', "bill_no", {
      type: Sequelize.STRING,
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
     await queryInterface.removeColumn('bill_interest_paid_audit', "bill_no")
  }
};
