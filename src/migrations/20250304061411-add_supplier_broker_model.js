'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     * await queryInterface.createTable('users', { id: Sequelize.INTEGER });
     */

    await queryInterface.createTable("supplier_broker", {
      id : {
        type: Sequelize.INTEGER, 
        primaryKey: true, 
        autoIncrement: true, 
        allowNull: false
      }, 
      company_id: {
        type: Sequelize.INTEGER, 
        allowNull: true
      }, 
      supplier_id : {
        type: Sequelize.INTEGER, 
        allowNull: true
      }, 
      broker_id: {
        type : Sequelize.INTEGER, 
        allowNull: true, 
      }, 
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      }
    })
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */

    await queryInterface.dropTable("supplier_broker") ; 
  }
};
