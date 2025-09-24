'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('received_rework_taka', 'last_production_weight', {
      type: Sequelize.FLOAT,
      allowNull: true,  
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('received_rework_taka', 'last_production_weight')
  }
};
