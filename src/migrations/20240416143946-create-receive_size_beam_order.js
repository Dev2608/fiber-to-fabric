'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('receive_size_beam', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      size_beam_order_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      quality_id: {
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
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      challan_no: {
        type: Sequelize.STRING
      },
      beam_type: {
        type: Sequelize.STRING
      },
      receive_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      total_meter: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      remaining_meter: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      machine_name: {
        type: Sequelize.STRING
      },
      bill_status : {
        type: Sequelize.ENUM("pending", "completed", "canceled"),
        allowNull: true,
        defaultValue: 'pending'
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

    await queryInterface.addColumn('size_beam_order_details', 'beam_no', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addColumn('size_beam_order_details', 'supplier_beam_no', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.addColumn('size_beam_order_details', 'taka', {
      type: Sequelize.FLOAT,
      allowNull: true
    });
    await queryInterface.addColumn('size_beam_order_details', 'net_weight', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('receive_size_beam');
    await queryInterface.removeColumn('size_beam_order_details', 'beam_no');
    await queryInterface.removeColumn('size_beam_order_details', 'supplier_beam_no');
    await queryInterface.removeColumn('size_beam_order_details', 'taka');
    await queryInterface.removeColumn('size_beam_order_details', 'net_weight');
  }
};
