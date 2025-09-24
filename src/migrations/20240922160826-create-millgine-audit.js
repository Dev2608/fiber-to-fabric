'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('millgine_cost_audit', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      for_machine: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
      },
      code: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      quantity: {
        type: Sequelize.FLOAT, // Adjust the type as necessary
        allowNull: false,
      },
      pcs: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      amount: {
        type: Sequelize.FLOAT, // Adjust the type as necessary
        allowNull: false,
      },
      remark: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
      deletedAt : {
        type : Sequelize.DATE,
        allowNull : true
      }
    });

    await queryInterface.addColumn('general_purchase_millgines','used_quantity', {
      type: Sequelize.FLOAT,  
      allowNull : true
    } )

    await queryInterface.addColumn('general_purchase_millgines','used_pis', {
      type: Sequelize.FLOAT,  
      allowNull : true
    } )
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('millgine_cost_audit');
    await queryInterface.removeColumn('general_purchase_millgines','used_quantity');
    await queryInterface.removeColumn('general_purchase_millgines','used_pcs');
  }
};
