'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.renameColumn('daily_tfo_reports', 'create_by', 'created_by');

  },

  async down (queryInterface, Sequelize) {
    await queryInterface.renameColumn('daily_tfo_reports', 'created_by', 'create_by');
  }
};
