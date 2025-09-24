'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
     await queryInterface.addColumn('sub_modules', 'operations', {
        type: Sequelize.JSON,
        allowNull : true,
        defaultValue : JSON.stringify(['create', 'read', 'update', 'delete','export'])
     })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('sub_modules', 'operations')
  }
};
