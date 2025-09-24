'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('employers', 'employee_type_id', {
      type: Sequelize.INTEGER,
      allowNull : true
    })
    await queryInterface.removeColumn('employers', 'type_name');
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('employers', 'employee_type_id');
    await queryInterface.addColumn('employers', 'type_name', {
      type: Sequelize.STRING,
      allowNull : true
    })
  }
};
