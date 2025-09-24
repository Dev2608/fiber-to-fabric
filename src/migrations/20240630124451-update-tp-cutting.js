'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('taka_tp_cuttings', 'cut_pis', {
      type: Sequelize.INTEGER,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('taka_tp_cuttings', 'status', {
      type: Sequelize.STRING,
      allowNull: true,
    })

    await queryInterface.addColumn('taka_tp_cuttings', 'bill_status', {
      type: Sequelize.STRING,
      allowNull: true,
    })

    await queryInterface.addColumn('inhouse_production', 'is_tp', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('taka_tp_cuttings', 'cut_pis')
    await queryInterface.removeColumn('taka_tp_cuttings', 'status')
    await queryInterface.removeColumn('taka_tp_cuttings', 'bill_status')
  }
};
