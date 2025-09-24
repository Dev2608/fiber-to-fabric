'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('advance_salary_reports', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      is_clear : {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      salary_type: {
        type: Sequelize.STRING,
        allowNull: false
      },
      user_id : {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      mobile_no : {
        type: Sequelize.STRING,
        allowNull: false
      },
      amount : {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      is_cash : {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      remark : {
        type: Sequelize.TEXT,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('now')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('now')
      },
      deletedAt: {
        allowNull: true,
        type: Sequelize.DATE
      }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('advance_salary_reports');
  }
};
