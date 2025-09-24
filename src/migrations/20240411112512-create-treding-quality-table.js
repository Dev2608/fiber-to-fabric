'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('trading_quality', {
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
      quality_group: {
        type: Sequelize.STRING,
        allowNull: true
      },
      vat_hsn_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      company_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      }, 
      created_by : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      production_type: {
        type: Sequelize.ENUM('taka(in house)', 'purchase/trading', 'job'),
        allowNull: false,
        defaultValue: 'purchase/trading'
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
    await queryInterface.dropTable('trading_quality');
  }
};
