'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
     await queryInterface.addColumn('schedule_gray_order_delivery', 'status', {
        type: Sequelize.STRING, // Change the data type to ENUM
        defaultValue: 'pending',
        allowNull: true,
     })
     
     await queryInterface.addColumn('loaded_beams', 'pissing_date', {
        type: Sequelize.DATE,
        allowNull: true
     })
     
      
  },

  async down (queryInterface, Sequelize) {
     await queryInterface.removeColumn('schedule_gray_order_delivery', 'status');
     await queryInterface.removeColumn('loaded_beams', 'pissing_date');
  }
};
