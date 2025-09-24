'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('passbook_audit', 'contract_statement_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('passbook_audit', 'is_reverted', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('passbook_audit', 'able_to_revert', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('passbook_audit', 'contract_statement_id')
    await queryInterface.removeColumn('passbook_audit', 'is_reverted')
    await queryInterface.removeColumn('passbook_audit', 'able_to_revert')
  }
};
