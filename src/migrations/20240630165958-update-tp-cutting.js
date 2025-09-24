'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Alter column type from DECIMAL(10, 2) to FLOAT
    await queryInterface.changeColumn('inhouse_production', 'meter', {
      type: Sequelize.FLOAT,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    // If you need to revert the change, specify how to rollback
    await queryInterface.changeColumn('inhouse_production', 'meter', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    });
  }
};
