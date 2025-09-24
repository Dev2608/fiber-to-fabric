'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add altering commands here.
    *
    * Example:
    * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
    */
    await queryInterface.addColumn('general_purchase_entries', "main_tcs", {
      type: Sequelize.STRING, 
      allowNull: true
    })
    await queryInterface.addColumn("general_purchase_entries", "main_tcs_amount", {
      type: Sequelize.STRING, 
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
    await queryInterface.removeColumn('general_purchase_entries', 'main_tcs')
    await queryInterface.removeColumn('general_purchase_entries', 'main_tcs_amount')
  }
};
