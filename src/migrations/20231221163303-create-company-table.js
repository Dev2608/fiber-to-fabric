// In the generated migration file (e.g., xxxxxxxxxx-create-companies-table.js)

'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('companies', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      gst_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      owner_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      company_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      owner_mobile: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      pancard_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      adhar_no: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      company_unit: {
        type: Sequelize.STRING,
        allowNull : true
      },
      bill_number_format: {
        type: Sequelize.STRING,
        allowNull : true
      },
      company_email: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      company_contact: {
        type: Sequelize.STRING,
        allowNull : true
      },
      address_line_1: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      address_line_2: {
        type: Sequelize.STRING,
        allowNull : true
      },
      country: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      state: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      city: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      pincode: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      bill_title: {
        type: Sequelize.STRING,
        allowNull : true
      },
      bank_name: {
        type: Sequelize.STRING,
        allowNull : true
      },
      account_number: {
        type: Sequelize.STRING,
        allowNull : true
      },
      ifsc_code: {
        type: Sequelize.STRING,
        allowNull : true
      },
      company_type: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      signature_url: {
        type: Sequelize.STRING,
        allowNull : true
      },
      company_logo_url: {
        type: Sequelize.STRING,
        allowNull : true
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('companies');
  },
};
