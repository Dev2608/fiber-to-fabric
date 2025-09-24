'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('inhouse_quality', 'tpm_s', {
      type: Sequelize.INTEGER
    });

    await queryInterface.addColumn('inhouse_quality', 'tpm_z', {
      type: Sequelize.INTEGER
    });

    await queryInterface.addColumn('inhouse_quality', 'need_design_no_in_challan', {
      type: Sequelize.BOOLEAN,
      defaultValue: false
    });

    await queryInterface.addColumn('inhouse_quality', 'per_day_production', {
      type: Sequelize.INTEGER,
      defaultValue: 0
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('inhouse_quality', 'tpm_s');
    await queryInterface.removeColumn('inhouse_quality', 'tpm_z');
    await queryInterface.removeColumn('inhouse_quality', 'need_design_no_in_challan');
    await queryInterface.removeColumn('inhouse_quality', 'per_day_production');
  }
};
