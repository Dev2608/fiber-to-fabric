'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('passbook_particular_type', 'head', {
      type: Sequelize.STRING,
      allowNull: true
    })

    await queryInterface.addColumn('passbook_particular_type', 'is_cost_per_meter', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('passbook_particular_type', 'head')
    await queryInterface.removeColumn('passbook_particular_type', 'is_cost_per_meter')
  }
};
