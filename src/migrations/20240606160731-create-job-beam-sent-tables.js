'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create job_beam_sent table
    await queryInterface.createTable('beam_sales', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      vehicle_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      quality_id : {
        type: Sequelize.INTEGER,  
        allowNull: false
      },
      challan_no: {
        type: Sequelize.STRING,
        allowNull: false
      },
      machine_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      beam_type: {
        type: Sequelize.ENUM('pasarela (primary)', 'non pasarela (primary)', 'non pasarela (secondary)'),
        allowNull: false
      },
      bill_status: {
        type: Sequelize.ENUM('pending', 'confirmed'),
        allowNull: false,
        defaultValue: 'pending'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // Create beam_sent_denier_detail table
    await queryInterface.createTable('beam_sales_denier_detail', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      beam_sale_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      quality_warp_detail_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // Create job_beam_sent_detail table
    await queryInterface.createTable('beam_sales_detail', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      beam_sale_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      recive_beam_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      job_beam_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('beam_sales');
    await queryInterface.dropTable('beam_sales_denier_detail');
    await queryInterface.dropTable('beam_sales_detail');
  }
};
