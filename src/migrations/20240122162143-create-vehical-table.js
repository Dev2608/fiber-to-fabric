'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    return queryInterface.createTable('vehicles', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      user_id : {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      vehicleNo: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      vehicleName: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      rateType: {
        type: Sequelize.ENUM('perTaka', 'perMeter'),
        allowNull: false,
      },
      pricePerRate: {
        type: Sequelize.DECIMAL(10, 2), // Adjust the precision and scale as needed
        allowNull: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('vehicles');
  }
};
