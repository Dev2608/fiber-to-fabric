'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('wastage_sale_reports', 'update_cashbook', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('wastage_sale_reports', 'update_cashbook')
  }
};
