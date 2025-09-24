'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('taka_tp_cuttings', 'from_taka', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    
    await queryInterface.changeColumn('taka_tp_cuttings', 'to_taka', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('taka_tp_cuttings', 'from_taka', {
      type: Sequelize.STRING,
      allowNull: true,
    });
    
    await queryInterface.changeColumn('taka_tp_cuttings', 'to_taka', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  }
};
