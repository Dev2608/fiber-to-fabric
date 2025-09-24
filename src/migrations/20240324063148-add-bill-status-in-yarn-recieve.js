'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('yarn_receive_challans', 'is_bill_created', {
      type: Sequelize.BOOLEAN,
      defaultValue : 0,
      allowNull : true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('yarn_receive_challans', 'is_bill_created')
  }
};
