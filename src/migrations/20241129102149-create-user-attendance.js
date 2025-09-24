'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('user_attendances', {
       id : {
         allowNull: false,  
         autoIncrement: true,
         primaryKey: true,
         type: Sequelize.INTEGER
       },
       user_id : {
         type: Sequelize.INTEGER,
         allowNull: true
       },
       company_id : {
         type: Sequelize.INTEGER,
         allowNull: true
       },
       created_by : {
         type: Sequelize.INTEGER,
         allowNull: true
       },
       shift : {
         type: Sequelize.ENUM('day', 'night'),
         allowNull: true,
         defaultValue: 'day'
       },
       present : {
         type: Sequelize.BOOLEAN,
         allowNull: true,
         defaultValue: false
       },
       present_count : {
         type: Sequelize.FLOAT,
         allowNull: true
       },
       is_over_time : {
         type: Sequelize.BOOLEAN,
         allowNull: true,
         defaultValue: false
       },       
       hours : {
         type: Sequelize.INTEGER,
         allowNull: true,
         defaultValue : 0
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
       deletedAt : {
         allowNull: true,
         type: Sequelize.DATE
       }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('user_attendances');
  }
};
