'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {

    await queryInterface.changeColumn('non_pasarela_beams', 'employee_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })
    
    await queryInterface.addColumn(
      'loaded_beams',
      'pasarela_date', 
      {
        type: Sequelize.DATE,
        allowNull: true
      }
    )
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('loaded_beams', 'pasarela_date');
    await queryInterface.changeColumn('non_pasarela_beams', 'employee_id', {
      type: Sequelize.INTEGER,
      allowNull: false
    })
  }
};
