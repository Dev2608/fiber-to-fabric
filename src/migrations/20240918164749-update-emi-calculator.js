'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('emi_calculator', 'dueDate', {
      type: Sequelize.STRING,
      allowNull: false,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('emi_calculator', 'dueDate', {
      type: Sequelize.DATEONLY,
      allowNull: false,
    });
  },
};
