'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    queryInterface.addColumn('parties', 'due_day_limit_active', {
       type: Sequelize.BOOLEAN,
       defaultValue: true,
       allowNull: false      
    })
  },

  async down (queryInterface, Sequelize) {
    queryInterface.removeColumn('parties', 'due_day_limit_active')
  }
};
