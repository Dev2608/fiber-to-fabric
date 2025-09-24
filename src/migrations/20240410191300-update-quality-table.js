'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('inhouse_quality', 'require_non_pasarela_beam', {
      type: Sequelize.FLOAT,
      allowNull: true,
    });

    await queryInterface.changeColumn('inhouse_quality', 'require_pasarela_beam', {
      type: Sequelize.FLOAT,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('inhouse_quality', 'require_non_pasarela_beam', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });

    await queryInterface.changeColumn('inhouse_quality', 'require_pasarela_beam', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });
  }
};
