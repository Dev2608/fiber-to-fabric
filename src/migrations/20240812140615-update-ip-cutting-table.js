'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('taka_tp_cuttings', 'from_taka_meter',{
      type: Sequelize.DECIMAL(10, 2),
      allowNull : true
    })

    await queryInterface.addColumn('taka_tp_cuttings', 'to_taka_meter',{
      type: Sequelize.DECIMAL(10, 2),
      allowNull : true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('taka_tp_cuttings', 'from_taka_meter')
    await queryInterface.removeColumn('taka_tp_cuttings', 'to_taka_meter')
  }
};
