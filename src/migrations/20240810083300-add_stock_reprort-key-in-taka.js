'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('job_beam_receive_details', 'is_beam_stock_added', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue : false
    })

    await queryInterface.addColumn('recieve_size_beam_details', 'is_beam_stock_added', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue : false
    })

    await queryInterface.addColumn('non_pasarela_beam_details', 'is_beam_stock_added', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue : true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('job_beam_receive_details', 'is_beam_stock_added')
    await queryInterface.removeColumn('recieve_size_beam_details', 'is_beam_stock_added')
    await queryInterface.removeColumn('non_pasarela_beam_details', 'is_beam_stock_added')
  }
};
