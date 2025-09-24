'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.renameColumn('companies', 'created_at', 'createdAt');
    await queryInterface.renameColumn('companies', 'updated_at', 'updatedAt');
    await queryInterface.renameColumn('company_partners', 'created_at', 'createdAt');
    await queryInterface.renameColumn('company_partners', 'updated_at', 'updatedAt');
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};
