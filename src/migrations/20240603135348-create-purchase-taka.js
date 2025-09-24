'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('purchase_taka_challan', {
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
      delivery_address: {
        type: Sequelize.STRING,
        allowNull: true
      },
      gst_state: {
        type: Sequelize.STRING,
        allowNull: true
      },
      gst_in: {
        type: Sequelize.STRING,
        allowNull: true
      },
      challan_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      gray_order_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      supplier_id: {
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
      total_meter: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      total_weight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      total_taka: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      is_grey : {
        type: Sequelize.BOOLEAN,
        allowNull: true,
      },
      bill_status : {
        type: Sequelize.ENUM('received', 'not_received'),
        allowNull: true,
        defaultValue: 'not_received'
      },
      payment_status : {
        type: Sequelize.ENUM('paid', 'not_paid'),
        allowNull: true,
        defaultValue: 'not_paid'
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

    await queryInterface.createTable('purchase_challan_detail', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      taka_challan_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      taka_no: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      meter: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      weight: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      in_stock: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue: true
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
      }
    });

    await queryInterface.createTable('purchase_taka_bills', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      is_paid: {
        type: Sequelize.BOOLEAN,
        allowNull: true,
      },
      gray_order_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      invoice_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      bill_date: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW,
      },
      due_date: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      taka_challan_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      discount_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      discount_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      SGST_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      SGST_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      CGST_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      CGST_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      IGST_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      IGST_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      round_off_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      net_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      TDS_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      after_TDS_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      TCS_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      TCS_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('purchase_taka_challan');
    await queryInterface.dropTable('purchase_challan_detail');
    await queryInterface.dropTable('purchase_taka_bills');
  }
};
