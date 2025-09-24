'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('yarn_orders', 'order_date', {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('yarn_orders', 'order_date')
  }
};
