'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    queryInterface.removeColumn('job_yarn_stock_report', 'supplier_id');
    queryInterface.addColumn('job_yarn_stock_report', 'supplier_name', {
      type: Sequelize.STRING,
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {

    queryInterface.removeColumn('job_yarn_stock_report', 'supplier_name');
    queryInterface.addColumn('job_yarn_stock_report', 'supplier_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })
  }
};
