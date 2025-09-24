'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    return queryInterface.createTable('supplier', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      user_id : {
        type : Sequelize.INTEGER,
        allowNull : false
      },
      supplier_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      supplier_company: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      hsn_code: {
        type: Sequelize.STRING,
        allowNull: true, // Modify as per your requirements
      },
      broker_id : {
       type : Sequelize.INTEGER,
       allowNull : false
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
    await queryInterface.dropTable('supplier');
  }
};
