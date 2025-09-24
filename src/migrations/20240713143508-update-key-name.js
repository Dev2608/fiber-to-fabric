'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.renameColumn('received_rework_taka', 'weight', 'received_weight');

    await queryInterface.addColumn('inhouse_production', 'is_rework_received', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('received_rework_taka', 'is_stock', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: true
    })
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.renameColumn('received_rework_taka', 'received_weight', 'weight');
    await queryInterface.removeColumn('inhouse_production', 'is_rework_received');
  }
};
