'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('employee_types', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      employee_type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      salary_type: {
        type: Sequelize.JSON, // Change the data type to JSON
        allowNull: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('now'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('now'),
      },
    });

    // Insert data into the employee_type table
    await queryInterface.bulkInsert('employee_types', [
      { employee_type: 'contractor', salary_type: ['monthly', 'attendance'] },
      { employee_type: 'BEAM pasaria/warpar', salary_type: ['BEAM pasaria', 'BEAM warpar'] },
      { employee_type: 'winding', salary_type: ['attendance', 'monthly', 'on production'] },
      { employee_type: 'pulti', salary_type: ['attendance', 'monthly', 'on production'] },
      { employee_type: 'Looms master', salary_type: ['attendance', 'monthly', 'on production'] },
      { employee_type: 'TFO master', salary_type: ['attendance', 'monthly', 'on production'] },
      { employee_type: 'supervisor', salary_type: ['attendance', 'monthly', 'on production'] },
      { employee_type: 'LOOMS', salary_type: ['attendance', 'monthly', 'on production', 'work basis'] },
      { employee_type: 'kandi', salary_type: ['attendance', 'monthly', 'on production', 'work basis'] },
      { employee_type: 'wrapping', salary_type: ['attendance', 'monthly', 'on production', 'work basis'] },
      { employee_type: 'cop winding', salary_type: ['attendance', 'monthly', 'on production', 'work basis'] },
      { employee_type: 'palti', salary_type: ['attendance', 'monthly', 'on production', 'work basis'] },
      { employee_type: 'boiler', salary_type: ['attendance', 'monthly', 'on production', 'work basis'] },
      { employee_type: 'ABC', salary_type: ['attendance', 'monthly', 'on production', 'work basis'] },
      { employee_type: 'RO PLANT', salary_type: ['attendance', 'monthly', 'on production', 'work basis'] },
      { employee_type: 'JACQUARD', salary_type: ['attendance', 'monthly', 'on production', 'work basis'] },
      { employee_type: 'DORI', salary_type: ['attendance', 'monthly', 'on production', 'work basis'] },
    ].map(entry => ({ ...entry, salary_type: JSON.stringify(entry.salary_type) }))); 
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('employee_types');
  }
};
