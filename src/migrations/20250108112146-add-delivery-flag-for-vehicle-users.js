'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('yarn_sales', 'is_delivery', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue : false
    })

    await queryInterface.addColumn('yarn_sales', 'delivery_date', {
      type: Sequelize.DATE,
      allowNull: true
    })

    await queryInterface.addColumn('yarn_sales', 'metadata', {
      type: Sequelize.TEXT,
      allowNull: true
    })


    await queryInterface.addColumn('job_works', 'is_delivery', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue : false
    })

    await queryInterface.addColumn('job_works', 'delivery_date', {
      type: Sequelize.DATE,
      allowNull: true
    })

    await queryInterface.addColumn('job_works', 'metadata', {
      type: Sequelize.TEXT,
      allowNull: true
    })

    await queryInterface.addColumn('beam_sale', 'is_delivery', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue : false
    })

    await queryInterface.addColumn('beam_sale', 'delivery_date', {
      type: Sequelize.DATE,
      allowNull: true
    })

    await queryInterface.addColumn('beam_sale', 'metadata', {
      type: Sequelize.TEXT,
      allowNull: true
    })

    await queryInterface.addColumn('sale_challans', 'is_delivery', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue : false
    })

    await queryInterface.addColumn('sale_challans', 'delivery_date', {
      type: Sequelize.DATE,
      allowNull: true
    })

    await queryInterface.addColumn('sale_challans', 'metadata', {
      type: Sequelize.TEXT,
      allowNull: true
    })

    await queryInterface.addColumn('job_beam_sent', 'is_delivery', {
      type: Sequelize.BOOLEAN,  
      allowNull: true,
      defaultValue : false
    })

    await queryInterface.addColumn('job_beam_sent', 'delivery_date', {
      type: Sequelize.DATE,
      allowNull: true
    })

    await queryInterface.addColumn('job_beam_sent', 'metadata', {
      type: Sequelize.TEXT,
      allowNull: true
    })

    await queryInterface.addColumn('job_yarn_sent', 'is_delivery', {
      type: Sequelize.BOOLEAN,  
      allowNull: true,
      defaultValue : false
    })

    await queryInterface.addColumn('job_yarn_sent', 'delivery_date', {
      type: Sequelize.DATE,
      allowNull: true
    })

    await queryInterface.addColumn('job_yarn_sent', 'metadata', {
      type: Sequelize.TEXT,
      allowNull: true
    })

  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('yarn_sales', 'is_delivery');
    await queryInterface.removeColumn('yarn_sales', 'delivery_date');
    await queryInterface.removeColumn('yarn_sales', 'metadata');
    await queryInterface.removeColumn('job_works', 'is_delivery');
    await queryInterface.removeColumn('job_works', 'delivery_date');
    await queryInterface.removeColumn('job_works', 'metadata');
    await queryInterface.removeColumn('beam_sales', 'is_delivery');
    await queryInterface.removeColumn('beam_sales', 'delivery_date');
    await queryInterface.removeColumn('beam_sales', 'metadata');
    await queryInterface.removeColumn('sale_challans', 'is_delivery');
    await queryInterface.removeColumn('sale_challans', 'delivery_date');
    await queryInterface.removeColumn('sale_challans', 'metadata');
    await queryInterface.removeColumn('job_beam_sent', 'is_delivery');
    await queryInterface.removeColumn('job_beam_sent', 'delivery_date');
    await queryInterface.removeColumn('job_beam_sent', 'metadata');
    await queryInterface.removeColumn('job_yarn_sent', 'is_delivery');
    await queryInterface.removeColumn('job_yarn_sent', 'delivery_date');
    await queryInterface.removeColumn('job_yarn_sent', 'metadata');
  }
};
