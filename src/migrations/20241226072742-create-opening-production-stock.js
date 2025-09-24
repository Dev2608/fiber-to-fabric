'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('opening_production_stocks', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      company_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      quality_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      machine_name : {
        type: Sequelize.STRING,
        allowNull: true
      },
      created_by : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      total_taka : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      total_meter : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      sold_meter : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      sold_taka : {
        type: Sequelize.INTEGER,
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
    await queryInterface.dropTable('opening_production_stocks');
  }
};
