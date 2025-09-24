'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('job_beam_receive_details', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      beam_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      job_beam_receive_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      supplier_beam_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      tars: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      pano: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      taka: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      meter: {
        type: Sequelize.INTEGER,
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
    await queryInterface.dropTable('job_beam_receive_details');
  }
};
