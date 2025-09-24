'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('employers', 'per_attendance', {
      type : Sequelize.DECIMAL(10, 2),
      allowNull : true,
      defaultValue : 0
    })

    await queryInterface.addColumn('employers', 'on_production', {
      type : Sequelize.DECIMAL(10, 2),
      allowNull : true,
      defaultValue : 0
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('employers', 'per_attendance');
    await queryInterface.removeColumn('employers', 'on_production');
  }
};
