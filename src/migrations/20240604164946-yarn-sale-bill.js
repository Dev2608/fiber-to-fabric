'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('yarn_sale_bills', 'amount' , {
      allowNull: true,
      type: Sequelize.DECIMAL(10, 2),
    })
    
    await queryInterface.addColumn('yarn_sale_bills', 'rate' , {
      allowNull: true,
      type: Sequelize.DECIMAL(10, 2),
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('yarn_sale_bills', 'amount')
    await queryInterface.removeColumn('yarn_sale_bills', 'rate')
  }
};
