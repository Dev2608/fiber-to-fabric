'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('loaded_beams', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: true,
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      beam_type: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      machine_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      pbn_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      jbn_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      non_pasarela_beam_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      load_date: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW
      },
      remark: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      peak : {
        type : Sequelize.FLOAT,
        allowNull : true
      },
      read : {
         type : Sequelize.FLOAT,
         allowNull : true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      updated_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      company_id: {
        type: Sequelize.INTEGER,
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
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('loaded_beams');
  },
};
