'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('debit_notes','extra_tex_name', {
      type: Sequelize.STRING,
      allowNull: true
    })

    await queryInterface.addColumn('credit_notes','extra_tex_name', {
      type: Sequelize.STRING,
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('debit_notes','extra_tex_name')
    await queryInterface.removeColumn('credit_notes','extra_tex_name')
  }
};
