'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('recieve_size_beam_details', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      ends_or_tars: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      tpm: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      grade: {
        type: Sequelize.STRING,
        allowNull: false
      },
      meters: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      pano: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      remark: {
        type: Sequelize.STRING,
        allowNull: true
      },
      receive_size_beam_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      beam_no: {
        type: Sequelize.STRING,
        allowNull: false
      },
      supplier_beam_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      taka: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      net_weight: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('recieve_size_beam_details');
  }
};
