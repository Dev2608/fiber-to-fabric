'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('inhouse_production', 'old_meter', {
      type: Sequelize.FLOAT,
      allowNull: true,
      })

    await queryInterface.addColumn('inhouse_production', 'old_weight', {
      type: Sequelize.FLOAT,
      allowNull: true,
      })

    await queryInterface.addColumn('inhouse_production', 'old_average', {
      type: Sequelize.FLOAT,
      allowNull: true,
      })
    
    
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('inhouse_production', 'old_meter')
    await queryInterface.removeColumn('inhouse_production', 'old_weight')
    await queryInterface.removeColumn('inhouse_production', 'old_average')
  }
};
