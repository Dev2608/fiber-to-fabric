'use strict';

const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Fetch all table names
    const tables = await queryInterface.showAllTables();

    // Iterate over each table and add the deletedAt column if it doesn't exist
    await Promise.all(tables.map(async (table) => {
      const tableDescription = await queryInterface.describeTable(table);
      if (!tableDescription.deletedAt) {
        return queryInterface.addColumn(table, 'deletedAt', {
          type: DataTypes.DATE,
          allowNull: true,
        });
      }
    }));
  },

  down: async (queryInterface, Sequelize) => {
    // Fetch all table names
    const tables = await queryInterface.showAllTables();

    // Iterate over each table and remove the deletedAt column if it exists
    await Promise.all(tables.map(async (table) => {
      const tableDescription = await queryInterface.describeTable(table);
      if (tableDescription.deletedAt) {
        return queryInterface.removeColumn(table, 'deletedAt');
      }
    }));
  }
};
