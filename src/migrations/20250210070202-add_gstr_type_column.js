'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('confirm_gst_for_particular_month', 'type', {
      type: Sequelize.STRING,
      allowNull: true, // Consider carefully if this should really be true
      // Add other options as needed, e.g., defaultValue, after, etc.
      // Example: defaultValue: 0, after: 'someExistingColumn'
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('confirm_gst_for_particular_month', 'type');
  }
};