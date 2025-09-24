'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
   await queryInterface.addColumn('check_taka_reports', 'is_confirm', {
     type: Sequelize.BOOLEAN,
     allowNull: true,
     defaultValue: false
   })

   await queryInterface.addColumn('other_reports', 'is_confirm', {
     type: Sequelize.BOOLEAN,
     allowNull: true,
     defaultValue: false
   })
   
   await queryInterface.addColumn('denier_wise_wastage_reports', 'is_confirm', {
     type: Sequelize.BOOLEAN,
     allowNull: true,
     defaultValue: false
   })

   await queryInterface.addColumn('wastage_sale_reports', 'is_confirm', {
     type: Sequelize.BOOLEAN,
     allowNull: true,
     defaultValue: false
   })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('check_taka_reports', 'is_confirm');
    await queryInterface.removeColumn('other_reports', 'is_confirm');
    await queryInterface.removeColumn('denier_wise_wastage_reports', 'is_confirm');
    await queryInterface.removeColumn('wastage_sale_reports', 'is_confirm');
  }
};
