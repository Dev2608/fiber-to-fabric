// In the generated migration file (e.g., xxxxxxxxxx-create-user-role-table.js)

'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('user_role', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      role: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });

    // Insert predefined roles
    const roles = [
      'admin',
      'supervisor',
      'broker',
      'party',
      'supplier',
      'employee',
      'collection user',
      'accountant',
      'vehicle user',
      'normal user',
      'partner user',
      'mending user',
      'folding user',
    ];

    const roleRecords = roles.map((role) => ({
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    await queryInterface.bulkInsert('user_role', roleRecords, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('user_role');
  },
};
