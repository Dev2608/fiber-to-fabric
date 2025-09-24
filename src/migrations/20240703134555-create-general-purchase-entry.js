'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('general_purchase_entries', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      debit_note_date: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      invoice_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      head: {
        type: Sequelize.ENUM('expenses', 'fixed_asset'),
        allowNull: true,
      },
      sub_head: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      due_date: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      remark: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      is_millgine_bill: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      sub_total: {
        type: Sequelize.DECIMAL,
        allowNull: true,
      },
      discount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      sgst_payable: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      cgst_payable: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      tds_particular_type: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      tds_percentable: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      round_off: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      grand_total: {
        type: Sequelize.DECIMAL,
        allowNull: true,
      },
      after_tds_amount: {
        type: Sequelize.DECIMAL,
        allowNull: true,
      },
      is_passbook_added: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      main_total: {
        type: Sequelize.DECIMAL,
        allowNull: true,
      },
      main_discount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      main_sgst: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      main_cgst: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      main_gst: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.createTable('general_purchase_millgines', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      general_purchase_entry_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      code: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      description: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      hsn_code: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      pis: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      quantity: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      rate: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      gst: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      amount: {
        type: Sequelize.DECIMAL,
        allowNull: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.createTable('general_purchase_entry_details', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      general_purchase_entry_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      class: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      total: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      discount: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      sgst: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      cgst: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      total_gst: {
        type: Sequelize.FLOAT,
        allowNull: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.createTable('general_purchase_entry_particulars', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      particular_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.createTable('general_purchase_sub_head_list', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      sub_type_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('general_purchase_sub_head_list');
    await queryInterface.dropTable('general_purchase_entry_particulars');
    await queryInterface.dropTable('general_purchase_entry_details');
    await queryInterface.dropTable('general_purchase_millgines');
    await queryInterface.dropTable('general_purchase_entries');
  }
};
