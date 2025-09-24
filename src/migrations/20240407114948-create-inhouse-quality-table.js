'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('inhouse_quality', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      quality_name: {
        type: Sequelize.STRING,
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
        type: Sequelize.STRING,
        allowNull: true
      },
      weight: {
        type: Sequelize.STRING,
        allowNull: true
      },
      need_weight_in_challan: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      show_to_party_broker : {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      weight_from: {
        type: Sequelize.STRING,
        allowNull: true
      },
      weight_to: {
        type: Sequelize.STRING,
        allowNull: true
      },
      production_rate: {
        type: Sequelize.STRING,
        allowNull: true
      },
      yarn_type: {
        type: Sequelize.ENUM('s/z', 's', 'z', 'zero'),
        allowNull: true
      },
      created_by : {
        type: Sequelize.INTEGER,
        allowNull: true
      }, 
      company_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      max_taka: {
        type: Sequelize.STRING,
        allowNull: true
      },
      production_type: {
        type: Sequelize.ENUM('taka(in house)', 'produciton/trading', 'job'),
        allowNull: true
      },
      require_non_pasarela_beam: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      require_pasarela_beam: {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('inhouse_quality');
  }
};
