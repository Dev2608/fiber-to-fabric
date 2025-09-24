'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('user_attendance_reports', 'shift', {
      type: Sequelize.ENUM('day', 'night'),
      allowNull: true,
      defaultValue: 'day'
    })

    await queryInterface.addColumn('employers', 'shift', {
      type: Sequelize.ENUM('day', 'night'),
      allowNull: true,
      defaultValue: 'day'
    })

    await queryInterface.removeColumn('user_attendance_reports', 'is_day_shifting')
    await queryInterface.removeColumn('employers', 'is_day_shifting')
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('user_attendance_reports', 'shift')
    await queryInterface.removeColumn('employers', 'shift')
    await queryInterface.addColumn('user_attendance_reports', 'is_day_shifting', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: true
    })
    await queryInterface.addColumn('employers', 'is_day_shifting', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: true
    })
  }
};
