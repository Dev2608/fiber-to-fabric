'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('passbook_audit', 'supplier_id' , {
      type: Sequelize.INTEGER,
      allowNull: true
    } )


    await queryInterface.addColumn('passbook_audit', 'party_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    } )

    await queryInterface.addColumn('cashbook_audit', 'supplier_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    } )

    await queryInterface.addColumn('cashbook_audit', 'party_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    } )
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('passbook_audit', 'supplier_id')

    await queryInterface.removeColumn('passbook_audit', 'party_id')

    await queryInterface.removeColumn('cashbook_audit', 'supplier_id')

    await queryInterface.removeColumn('cashbook_audit', 'party_id')
  }
};
