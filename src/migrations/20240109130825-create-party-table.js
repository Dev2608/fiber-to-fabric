'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    return queryInterface.createTable('parties', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      user_id : {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      checker_name: {
        type: Sequelize.STRING,
        allowNull: true, // Adjust allowNull based on your requirements
      },
      checker_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      delivery_address: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      overdue_day_limit: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      credit_limit: {
        type: Sequelize.DECIMAL(10, 2), // Adjust precision and scale based on your requirements
        allowNull: true,
      },
      broker_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      company_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      company_gst_number: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('parties');
  }
};
