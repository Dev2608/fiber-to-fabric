'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeColumn('size_beam_orders', 'supplier_company')
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.addColumn('size_beam_orders', 'supplier_company', {
      type: Sequelize.STRING
    })
  }
};
