'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create purchased_return table
    await queryInterface.createTable('purchased_return', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      purchase_challan_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      supplier_name : {
        type: Sequelize.STRING,
        allowNull: true
      },
      quality_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt : {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      deletedAt : {
        type : Sequelize.DATE,
        allowNull : true
      }
    });

    // Add purchased_return_id column to purchase_challan_detail table
    await queryInterface.addColumn('purchase_challan_detail', 'purchased_return_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    });

    await queryInterface.addColumn('purchase_challan_detail', 'is_returned', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('purchase_challan_detail', 'purchased_return_id');

    // Drop purchased_return table
    await queryInterface.dropTable('purchased_return');
    await queryInterface.removeColumn('purchase_challan_detail', 'is_returned');
  }
};
