'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('passbook_audit', 'is_confirm', {
      type: Sequelize.BOOLEAN,
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('passbook_audit', 'is_confirm')
  }
};
