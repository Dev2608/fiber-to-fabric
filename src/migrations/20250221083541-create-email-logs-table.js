'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('email_logs', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      }, 
      email: {
        type: Sequelize.STRING,
        allowNull: false
      }, 
      status: {
        type: Sequelize.STRING,
        allowNull: false
      }, 
      response: {   
        type: Sequelize.STRING, 
        allowNull: true
      }, 
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW")
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue:  Sequelize.fn("NOW")
      }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable("email_logs")
  }
};
