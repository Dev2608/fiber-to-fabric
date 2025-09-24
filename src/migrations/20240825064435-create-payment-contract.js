'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('payment_contract', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      bank_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      bank_balance : {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      from_remark : {
        type: Sequelize.TEXT,
        allowNull: true
      },
      is_transfer_to_company : {
        type: Sequelize.BOOLEAN,
        allowNull: true
      },
      to_company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      to_bank_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      to_bank_balance : {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      sent_amount : {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      to_remark : {
        type: Sequelize.TEXT,
        allowNull: true
      },
      company_partner_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: Sequelize.NOW
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true
      }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('payment_contract');
  }
};
