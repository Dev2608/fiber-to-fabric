'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('task_assignments', 'achievement', {
      type: Sequelize.STRING, // Change the data type accordingly
      allowNull: true,
    });

    await queryInterface.addColumn('task_assignments', 'reason', {
      type: Sequelize.STRING, // Change the data type accordingly
      allowNull: true,
    });

    await queryInterface.addColumn('task_assignments', 'status', {
      type: Sequelize.ENUM('PENDING', 'PROGRESS', 'COMPLETED'), // Change the data type to ENUM
      defaultValue: 'PENDING', // Set a default value if needed
      allowNull: false,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('task_assignments', 'achievement');
    await queryInterface.removeColumn('task_assignments', 'reason');
    await queryInterface.removeColumn('task_assignments', 'status');
  }
};
