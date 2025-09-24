'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('size_beam_orders', 'pending_meter', {
      type: Sequelize.INTEGER,
      allowNull: true, 
      defaultValue: 0, 
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('size_beam_orders', 'pending_meter');
  }
};
