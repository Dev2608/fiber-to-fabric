'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('user_salary_paid_logs', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      amount: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      from : {
        type: Sequelize.STRING,
        allowNull: true
      },
      to : {
        type: Sequelize.STRING,
        allowNull: true
      },
      time_slice: {
        type: Sequelize.ENUM('month', '1_to_15', '16_to_31'),
        allowNull: false,
      },
      salary_type : {
        type: Sequelize.STRING,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      deletedAt : {
        allowNull: true,
        type: Sequelize.DATE
      }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('user_salary_paid_logs');
  }
};
