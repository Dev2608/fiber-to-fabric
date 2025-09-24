'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('inhouse_weft_details', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      quality_id : {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      yarn_stock_company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      pano: {
        type: Sequelize.STRING,
        allowNull: true
      },
      peak: {
        type: Sequelize.STRING,
        allowNull: true
      },
      dobby_rpm: {
        type: Sequelize.STRING,
        allowNull: true
      },
      production_per_day: {
        type: Sequelize.STRING,
        allowNull: true
      },
      read: {
        type: Sequelize.STRING,
        allowNull: true
      },
      tpm: {
        type: Sequelize.STRING,
        allowNull: true
      },
      weft_weight: {
        type: Sequelize.STRING,
        allowNull: true
      },
      total_weight: {
        type: Sequelize.STRING,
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
    await queryInterface.dropTable('inhouse_weft_details');
  }
};
