'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn(`yarn_receive_challans`, `is_manually`, {
      type: Sequelize.STRING, 
      allowNull: true
    })

    await queryInterface.addColumn(`yarn_bills`, `is_manually`, {
      type: Sequelize.STRING, 
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('yarn_receive_challans', 'is_manually');
    await queryInterface.removeColumn('yarn_bills', 'is_manually');
  }
};
