'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('yarn_receive_challans', "is_return", {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false
    })

    await queryInterface.addColumn('yarn_receive_challans', "yarn_challan_return_id", {
      type: Sequelize.INTEGER,
      allowNull: false,
    })

    await queryInterface.addColumn('purchase_taka_challan', "is_return", {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })
  },

  async down (queryInterface, Sequelize) {
     await queryInterface.removeColumn('yarn_receive_challans', "is_return")

     await queryInterface.removeColumn('yarn_receive_challans', "yarn_challan_return_id")

     await queryInterface.removeColumn('purchase_taka_challan', "is_return")
  }
};
