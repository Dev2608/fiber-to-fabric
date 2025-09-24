'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('beam_sale_return', {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      beam_sale_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      supplier_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      quality_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      supplier_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });

    await queryInterface.addColumn('beam_sale_detail', 'is_return', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });

    await queryInterface.addColumn('beam_sale_detail', 'beam_sale_return_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })


    await queryInterface.addColumn('credit_notes', 'beam_sale_return_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })

    await queryInterface.addColumn('credit_notes', 'beam_sale_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    })
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('beam_sale_return');
    await queryInterface.removeColumn('beam_sale_detail', 'is_return');
    await queryInterface.removeColumn('beam_sale_detail', 'beam_sale_return_id');

    await queryInterface.removeColumn('credit_notes', 'beam_sale_return_id');
    await queryInterface.removeColumn('credit_notes', 'beam_sale_id');
  },
};
