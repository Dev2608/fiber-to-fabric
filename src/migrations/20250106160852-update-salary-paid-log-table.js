'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('user_salary_paid_logs', "total_amount", {
      type : Sequelize.FLOAT,
      allowNull : true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('user_salary_paid_logs', "total_amount")
  }
};
