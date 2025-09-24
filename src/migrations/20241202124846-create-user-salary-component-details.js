'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('user_salary_component_details', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      bonus: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      deduction: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      cf_advance: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      time_slice : {
        type: Sequelize.ENUM('month', '1_to_15', '16_to_31'),
        allowNull: false
      },
      created_by : {
        type: Sequelize.INTEGER,  
        allowNull: false
      },
      company_id : {
        type: Sequelize.INTEGER,  
        allowNull: false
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

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('user_salary_component_details');
  }
};
