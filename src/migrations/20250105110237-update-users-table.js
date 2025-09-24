'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
   await queryInterface.addColumn(
     'users',
     'gst_registered_date',
      {
         type: Sequelize.DATE,
         allowNull: true
      }
   )

   await queryInterface.addColumn(
     'users',
     'gst_date',
      {
         type: Sequelize.DATE,
         allowNull: true
      }
   )
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('users', 'gst_registered_date')
    await queryInterface.removeColumn('users', 'gst_date')
  }
};
