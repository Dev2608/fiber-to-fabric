'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create sale_challan_return table
    await queryInterface.createTable('sale_challan_return', {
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
      sale_challan_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      supplier_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    // Add sale_challan_return_id column to sale_challan_detail table
    await queryInterface.addColumn('sale_challan_details', 'sale_challan_return_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    });

    await queryInterface.addColumn('sale_challan_details', 'is_returned', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('sale_challan_detail', 'sale_challan_return_id');

    // Drop sale_challan_return table
    await queryInterface.dropTable('sale_challan_return');
    await queryInterface.removeColumn('sale_challan_detail', 'is_returned');
  }
};
