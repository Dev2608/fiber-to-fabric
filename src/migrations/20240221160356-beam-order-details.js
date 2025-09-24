'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('size_beam_order_details', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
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
        allowNull: true // Assuming it can be nullable, adjust if necessary
      },
      order_no: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      size_beam_order_id: {
        type: Sequelize.INTEGER,
        allowNull: false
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
    await queryInterface.dropTable('size_beam_order_details');
  }
};
