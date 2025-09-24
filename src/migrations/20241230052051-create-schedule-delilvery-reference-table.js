'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('schedule_gray_order_delivery', {
       id : {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: Sequelize.INTEGER
       },
       gray_order_id : {
          type: Sequelize.INTEGER,
          allowNull: false
       },
       party_id : {
          type: Sequelize.INTEGER,
          allowNull: false
       },
       quality_id : {
          type: Sequelize.INTEGER,
          allowNull: true
       },
       delivery_date : {
          type: Sequelize.DATE,
          allowNull: false
       },
       pending_taka : {
         type : Sequelize.INTEGER,
         allowNull : true
       },
       pending_meter : {
         type : Sequelize.INTEGER,
         allowNull : true
       },
       total_taka : {
         type : Sequelize.INTEGER,  
         allowNull : true
       },
       total_meter : {
         type : Sequelize.INTEGER,
         allowNull : true
       },
       created_by : {
         type : Sequelize.INTEGER,
         allowNull : true
       },
       company_id : {
         type : Sequelize.INTEGER,
         allowNull : true
       },
       notes : {
         type : Sequelize.TEXT,
         allowNull : true
       },
       createdAt: {
         allowNull: false,
         type: Sequelize.DATE,
         defaultValue: Sequelize.fn('now'),
       },
       updatedAt: {
         allowNull: false,
         type: Sequelize.DATE,
         defaultValue: Sequelize.fn('now'),
       },
       deletedAt: {
         allowNull: true,
         type: Sequelize.DATE,
       }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('schedule_gray_order_delivery');
  }
};
