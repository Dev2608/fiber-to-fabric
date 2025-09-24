'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('job_yarn_stock_report', 'beam_stock', {
      type: Sequelize.FLOAT,
      allowNull: true
    });
  },

  async down (queryInterface, Sequelize) {

    queryInterface.removeColumn('job_yarn_stock_report', 'beam_stock');
  }
};
