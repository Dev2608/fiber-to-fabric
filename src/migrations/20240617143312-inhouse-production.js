'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('inhouse_production', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      production_date: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW
      },
      last_enter_taka_no: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      taka_no: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      meter: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      weight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      machine_no: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      average: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      beam_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      beam_load_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      production_meter: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      pending_meter: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      pending_percentage: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
      },
      grade: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      pis: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      generate_qr_code: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue : false
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      status: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('inhouse_production');
  }
};
