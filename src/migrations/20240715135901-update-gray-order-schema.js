'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('gray_orders', 'discount', {
      type: Sequelize.FLOAT,
      allowNull: true,
      defaultValue: 0
    })

    await queryInterface.addColumn('size_beam_order_details', 'is_received', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false
    })

    await queryInterface.addColumn('recieve_size_beam_details', 'size_beam_order_detail_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('gray_orders', 'discount');
    await queryInterface.removeColumn('size_beam_order_details', 'is_received');
  }
};
