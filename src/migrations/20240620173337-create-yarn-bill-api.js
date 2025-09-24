'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('yarn_bill_detail', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      bill_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      yarn_challan_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      quantity_rate : {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      quantity_amount : {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      deletedAt : {
        type : Sequelize.DATE,
        allowNull : true
      }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('yarn_bill_detail')
  }
};
