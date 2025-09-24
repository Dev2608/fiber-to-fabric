'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('inhouse_quality');
    
    await queryInterface.createTable('inhouse_quality', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      quality_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      quality_weight: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      need_quality_name_in_challan: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      quality_group: {
        type: Sequelize.STRING,
        allowNull: true
      },
      need_quality_group_in_challan: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      design_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      vat_hsn_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      licence_meter: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      weight: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      need_weight_in_challan: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      weight_from: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      weight_to: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      production_rate: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      yarn_type: {
        type: Sequelize.ENUM('s/z', 's', 'z', 'zero'),
        allowNull: true
      },
      show_to_party_broker: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false,
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      max_taka: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      tpm_s: {
        type: Sequelize.FLOAT
      },
      tpm_z: {
        type: Sequelize.FLOAT
      },
      need_design_no_in_challan: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      per_day_production: {
        type: Sequelize.FLOAT,
        defaultValue: 0
      },
      require_non_pasarela_beam: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      require_pasarela_beam: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      }
    });

  },

  down: async (queryInterface, Sequelize) => {
    // Drop the table
    await queryInterface.dropTable('inhouse_quality');
  }
};
