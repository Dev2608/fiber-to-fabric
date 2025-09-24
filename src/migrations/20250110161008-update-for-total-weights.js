'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("job_beam_sent_detail", 'weight', 
     {
      type: Sequelize.FLOAT,
      allowNull: true,
     })

     await queryInterface.addColumn('beam_sale_detail', 'weight', {
      type: Sequelize.FLOAT,
      allowNull: true
     })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("job_beam_sent_detail", 'weight')

    await queryInterface.removeColumn('beam_sale_detail', 'weight')
  }
};
