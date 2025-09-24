'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('job_beam_receive', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      challan_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      challan_beam_type: {
        type: Sequelize.ENUM('pasarela (primary)', 'non pasarela (primary)', 'non pasarela (secondary)'),
        allowNull: true,
        defaultValue: 'pasarela (primary)'
        
      },
      receive_date: {
        type: Sequelize.DATE,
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
    await queryInterface.dropTable('job_beam_receive');
  }
};
