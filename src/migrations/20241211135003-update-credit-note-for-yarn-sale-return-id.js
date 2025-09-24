'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('credit_notes', 'yarn_sale_challan_id',  {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('credit_notes', 'yarn_sale_retrun_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('credit_notes', 'yarn_sale_challan_id')

    await queryInterface.removeColumn('credit_notes', 'yarn_sale_retrun_id')
  }
};
