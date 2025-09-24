'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('recevice_size_beam_return', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      size_beam_order_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      receive_size_beam_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      supplier_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      beam_type : {
        type: Sequelize.STRING,
        allowNull: true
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
      deletedAt : {
        type : Sequelize.DATE,
        allowNull : true
      }
    })

    await queryInterface.addColumn('recieve_size_beam_details', 'is_return', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('recieve_size_beam_details', 'recevice_size_beam_return_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('general_purchase_entries', 'is_return', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    })

    await queryInterface.addColumn('general_purchase_entries', 'total_return_amount', {
      type: Sequelize.INTEGER,
      allowNull: true
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('recevice_size_beam_return');
  }
};
