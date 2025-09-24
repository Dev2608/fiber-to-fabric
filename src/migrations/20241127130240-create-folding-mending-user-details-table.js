'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('folding_mending_user_details', {
      id : {
        type : Sequelize.INTEGER,
        allowNull : true,
        autoIncrement : true,
        primaryKey : true
      },
      user_id : {
        type : Sequelize.INTEGER,
        allowNull : true
      },
      company_id : {
        type : Sequelize.INTEGER,
        allowNull : true
      },
      created_by : {
        type : Sequelize.INTEGER,
        allowNull : true
      },
      is_regular_per_taka : {
        type : Sequelize.BOOLEAN,
        allowNull : true
      },
      regular_rate : {
        type : Sequelize.DECIMAL(10, 2),
        allowNull : true
      },
      is_rework_per_taka : {
        type : Sequelize.BOOLEAN,
        allowNull : true
      },
      is_folding : {
        type : Sequelize.BOOLEAN,
        allowNull : true
      },
      rework_rate : {
        type : Sequelize.DECIMAL(10, 2),
        allowNull : true
      },
      from_taka_number : {
        type : Sequelize.INTEGER,
        allowNull : true
      }, 
      to_taka_number : {
        type : Sequelize.INTEGER,
        allowNull : true
      },
      createdAt : {
        type : Sequelize.DATE,
        allowNull : true
      },
      updatedAt : {
        type : Sequelize.DATE,
        allowNull : true
      },
      deletedAt : {
        type : Sequelize.DATE,
        allowNull : true
      }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('folding_mending_user_details');
  }
};
