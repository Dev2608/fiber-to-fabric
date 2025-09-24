'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('opening_balance_audit', 'passbook_audit_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('payment_contract', 'passbook_audit_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    })

    await queryInterface.removeColumn('passbook_audit', 'contract_statement_id')
  
    await queryInterface.addColumn('cashbook_audit', 'is_reverted', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })
  
    await queryInterface.addColumn('cashbook_audit', 'able_to_revert', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: true
    })

    await queryInterface.addColumn('wastage_sale_reports', 'cashbook_audit_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('opening_balance_audit', 'passbook_audit_id')
    await queryInterface.removeColumn('payment_contract', 'passbook_audit_id')
    await queryInterface.removeColumn('cashbook_audit', 'is_reverted')
    await queryInterface.removeColumn('cashbook_audit', 'able_to_revert')
    await queryInterface.removeColumn('wastage_sale_reports', 'cashbook_audit_id')
    await queryInterface.addColumn('passbook_audit', 'contract_statement_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })
  }
};
