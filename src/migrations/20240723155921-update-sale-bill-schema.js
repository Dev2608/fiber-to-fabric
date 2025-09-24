'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('sale_bills', 'sale_challan_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    });

    await queryInterface.addColumn('sale_bills', 'e_way_bill_no', {
      type: Sequelize.STRING,
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('sale_bills', 'sale_challan_id');
    await queryInterface.removeColumn('sale_bills', 'e_way_bill_no');
  }
};
