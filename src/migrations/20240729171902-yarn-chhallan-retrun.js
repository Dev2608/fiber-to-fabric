'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('yarn_challan_return', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      yarn_challan_id: {
        type: Sequelize.INTEGER
      },
      return_quantity: {
        type: Sequelize.FLOAT,
        defaultValue: 0,
        allowNull: false
      },
      return_cartoon : {
        type: Sequelize.FLOAT,
        defaultValue: 0,
        allowNull: false
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER
      },
      createdAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('yarn_challan_return')
  }
};
