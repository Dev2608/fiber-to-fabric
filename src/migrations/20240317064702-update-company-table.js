'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('companies', 'is_active', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true
    })

    await queryInterface.removeColumn('companies', 'company_type')
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('companies', 'is_active')
    await queryInterface.addColumn('companies', 'company_type', {
      type: Sequelize.ENUM('sale', 'purchase', 'production'),
      allowNull: true
    })
  }
};
