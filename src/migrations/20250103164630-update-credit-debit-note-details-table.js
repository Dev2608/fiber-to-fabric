'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('credit_note_details', 'quality_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('credit_note_details', 'yarn_company_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('credit_notes', 'yarn_company_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })
    
    await queryInterface.addColumn('credit_note_details', 'job_gray_sale_bill_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('credit_note_details', 'job_work_bill_id', {
      type: Sequelize.INTEGER,
      allowNull: true 
    })
    
     // debit note 
     await queryInterface.addColumn('debit_note_details', 'quality_id', {
      type: Sequelize.INTEGER,
      allowNull: true
     })

     await queryInterface.addColumn('debit_note_details', 'yarn_company_id', {
      type: Sequelize.INTEGER,
      allowNull: true
     })
     
     await queryInterface.addColumn('debit_notes', 'yarn_company_id', {
      type: Sequelize.INTEGER,
      allowNull: true
     })
  },

  async down (queryInterface, Sequelize) {
     await queryInterface.removeColumn('credit_note_details', 'quality_id')
     await queryInterface.removeColumn('credit_note_details', 'yarn_company_id')
     await queryInterface.removeColumn('credit_note_details', 'job_gray_sale_bill_id')
     await queryInterface.removeColumn('credit_note_details', 'job_work_bill_id')

     await queryInterface.removeColumn('debit_note_details', 'quality_id')
     await queryInterface.removeColumn('debit_note_details', 'yarn_company_id')
     await queryInterface.removeColumn('debit_notes', 'yarn_company_id')
  }
};
