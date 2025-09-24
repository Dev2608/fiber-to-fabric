'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('material_store', {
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
      particular_name : {
        type : Sequelize.STRING,
        allowNull : true
      },
      total : {
        type : Sequelize.FLOAT,
        allowNull : true
      },
      in_use: { 
        type : Sequelize.FLOAT,
        allowNull : true
      },
      empty : {
        type : Sequelize.FLOAT,
        allowNull : true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.fn('NOW')
      },
      deletedAt : {
        type : Sequelize.DATE,
        allowNull : true,
        defaultValue: Sequelize.fn('NOW')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.fn('NOW')
      }
    });

    await queryInterface.addColumn('millgine_cost_audit', 'description', {
      type: Sequelize.TEXT,
      allowNull: true
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('material_store');
    await queryInterface.removeColumn('millgine_cost_audit', 'description');
  }
};
