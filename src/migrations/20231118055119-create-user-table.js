'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      first_name: {
        type: Sequelize.STRING,
        allowNull : true
      },
      last_name: {
        type: Sequelize.STRING,
        allowNull : true
      },
      organization: {
        type: Sequelize.STRING,
      },
      mobile_number: {
        type: Sequelize.STRING,
      },
      email: {
        type: Sequelize.STRING,
        allowNull : true
      },
      address_building: {
        type: Sequelize.STRING,
        allowNull : true
      },
      address_city: {
        type: Sequelize.STRING,
        allowNull : true
      },
      address_state: {
        type: Sequelize.STRING,
        allowNull : true
      },
      otp_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      email_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      password: {
        type: Sequelize.STRING,
      },
      registration_step : {
        type: Sequelize.INTEGER,
        defaultValue: 1,
        allowNull: true,
      },
      role_id : {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('users');
  }
};
