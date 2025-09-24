'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('employers', 'is_day_shifting', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue : true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('employers', 'is_day_shifting')
  }
};
