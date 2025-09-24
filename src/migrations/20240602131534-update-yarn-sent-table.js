'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.renameColumn('job_yarn_sent', 'party_id', 'supplier_id');
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.renameColumn('job_yarn_sent', 'supplier_id', 'party_id');
  }
};
