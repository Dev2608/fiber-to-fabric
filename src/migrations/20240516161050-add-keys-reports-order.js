'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('wastage_sale_reports', 'deletedAt', {
      type: Sequelize.DATE,
      allowNull: true,
      defaultValue: Sequelize.NOW 
    })

    await queryInterface.addColumn('wastage_sale_reports', 'deleted_by', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('user_attendance_reports', 'is_confirm', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('user_attendance_reports', 'confirmedAt', {
      type: Sequelize.DATE,
      allowNull: true,
      defaultValue: Sequelize.NOW
    })

    await queryInterface.addColumn('check_taka_reports', 'is_solved', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('check_taka_reports', 'solved_notes', {
      type: Sequelize.TEXT,
      allowNull: true
    })

    await queryInterface.addColumn('check_taka_reports', 'solvedAt', {
      type: Sequelize.DATE,
      allowNull: true,
      defaultValue: Sequelize.NOW
    })

    await queryInterface.addColumn('gray_orders', 'supplier_name', {
      type: Sequelize.STRING,
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};
