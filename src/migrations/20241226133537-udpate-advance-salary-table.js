'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('advance_salary_reports', 'bank_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('passbook_audit', 'is_manually_created', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue : false
    })

    await queryInterface.addColumn('passbook_audit', 'advance_salary_report_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue : false
    })

    await queryInterface.addColumn('cashbook_audit', 'advance_salary_report_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue : false
    })

    await queryInterface.addColumn('cashbook_audit', 'is_interest_paid', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue : false
    })


    await queryInterface.createTable('bill_interest_paid_audit', { 
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      bill_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      model : {
        type: Sequelize.STRING,
        allowNull: true
      }, 
      party_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
      cashbook_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      company_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      interest_amount : {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      is_reverted : {
        type: Sequelize.BOOLEAN,
        allowNull: true,
        defaultValue : false
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
      deletedAt: {
        allowNull: true,
        type: Sequelize.DATE
      }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('advance_salary_reports', 'bank_id')
    await queryInterface.removeColumn('passbook_audit', 'is_manually_created')
    await queryInterface.removeColumn('passbook_audit', 'advance_salary_report_id')
    await queryInterface.removeColumn('cashbook_audit', 'advance_salary_report_id')
    await queryInterface.removeColumn('cashbook_audit', 'is_interest_paid')

    await queryInterface.dropTable('bill_interest_paid_audit')
  }
};
