'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create sale_challans table
    await queryInterface.createTable('sale_challans', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      customer_gst_state: {
        type: Sequelize.STRING,
        allowNull: true
      },
      is_gray: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      challan_type: {
        type: Sequelize.STRING,
        allowNull: true
      },
      challan_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      pending_meter: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      pending_weight: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      pending_taka: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      company_gst_state: {
        type: Sequelize.STRING,
        allowNull: true
      },
      delivery_address: {
        type: Sequelize.STRING,
        allowNull: true
      },
      gray_order_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      broker_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      vehicle_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      total_weight: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      total_taka: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      delivery_note: {
        type: Sequelize.STRING,
        allowNull: true
      },  
      bill_status : {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: 'pending'
      },
      is_paid : {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: false
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    // Create sale_challan_types table
    await queryInterface.createTable('sale_challan_types', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      sale_challan_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      sale_challan_type: {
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
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    // Create sale_challan_details table
    await queryInterface.createTable('sale_challan_details', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      taka_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      meter: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      weight: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      sale_challan_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      index: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      lot_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      model: {
        type: Sequelize.STRING,
        allowNull: true
      },
      company_id: {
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
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    });

    await queryInterface.addColumn('inhouse_production', 'is_stock', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: true
    })

    await queryInterface.addColumn('inhouse_production', 'sale_challan_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('purchase_challan_detail', 'sale_challan_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('job_challan_detail', 'sale_challan_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('sale_challan_details');
    await queryInterface.dropTable('sale_challan_types');
    await queryInterface.dropTable('sale_challans');

    await queryInterface.removeColumn('inhouse_production', 'is_stock');
    await queryInterface.removeColumn('inhouse_production', 'sale_challan_id');
    await queryInterface.removeColumn('purchase_challan_detail', 'sale_challan_id');
    await queryInterface.removeColumn('job_challan_detail', 'sale_challan_id');
  }
};
