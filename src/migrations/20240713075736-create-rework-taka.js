'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('received_rework_taka', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      taka_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      meter: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      received_meter: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      short: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      weight: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      average: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      tp: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      pis: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('received_rework_taka');
  }
};
