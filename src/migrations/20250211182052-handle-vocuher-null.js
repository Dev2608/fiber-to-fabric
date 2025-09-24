'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('journal_payment_voucher', 'from_particular', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.changeColumn('journal_payment_voucher', 'to_particular', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.changeColumn('journal_payment_voucher', 'from_particular', {
      type: Sequelize.STRING,
      allowNull: false,
    });

    await queryInterface.changeColumn('journal_payment_voucher', 'to_particular', {
      type: Sequelize.STRING,
      allowNull: false,
    });
  }
};