'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
     await queryInterface.createTable('machine_wise_rate_difference', {
       id: {
         type: Sequelize.INTEGER,
         primaryKey: true,
         autoIncrement: true
       },
       company_id: {
         type: Sequelize.INTEGER,
         allowNull: true
       },
       created_by: {
         type: Sequelize.INTEGER,
         allowNull: true
       },
       machine_no: {
         type: Sequelize.INTEGER,
         allowNull: true
       },
       rate: {
         type: Sequelize.DECIMAL(10, 2),
         allowNull: true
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
    await queryInterface.dropTable('machine_wise_rate_difference');
  }
};
