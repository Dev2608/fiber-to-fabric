'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('taka_tp_cuttings', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      created_by: {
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
      from_type: {
        type: Sequelize.ENUM('taka(inhouse)', 'purchase/trading', 'job'),
        allowNull: true,
      },
      to_type: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      from_taka: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      to_taka: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      total_meter: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      total_weight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      remark: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW,
      },
      is_taka_tp: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false,
      },
      is_sample_cutting: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false,
      },
      is_cut: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false,
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('taka_tp_cuttings');
  }
};
