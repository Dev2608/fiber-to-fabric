'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('credit_notes', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      credit_note_number: {
        type: Sequelize.STRING,
        allowNull: true
      },
      credit_note_type: {
        type: Sequelize.STRING,
        allowNull: true
      },
      sale_challan_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      gray_order_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      party_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      sale_return_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      hsn_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      total_taka: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      total_meter: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      quality: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      discount_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      discount_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      SGST_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      SGST_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      CGST_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      CGST_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      IGST_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      IGST_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      round_off_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      net_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      net_rate: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      rate: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      tcs_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      tcs_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      invoice_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      particular_name: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      extra_tex_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      extra_tex_amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    })
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('credit_notes')
  }
};
