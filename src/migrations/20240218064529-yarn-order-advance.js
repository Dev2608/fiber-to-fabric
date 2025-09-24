'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('yarn_order_advances', {
      id : {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      yarn_order_id: {
        allowNull: false,
        type: Sequelize.INTEGER
      },
      company_id: {
        allowNull: false,
        type: Sequelize.INTEGER,
      },
      bank_name: {
        type: Sequelize.STRING
      },
      supplier_id: {
        allowNull: false,
        type: Sequelize.INTEGER,
      },
      cheque_no: {
        type: Sequelize.STRING
      },
      advance_amount: {
        type: Sequelize.DECIMAL(10, 2)
      },
      remaining_amount: {
        type: Sequelize.DECIMAL(10, 2)
      },
      status: {
        type: Sequelize.STRING
      },
      created_by: {
        allowNull: false,
        type: Sequelize.INTEGER,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('yarn_order_advances');
  }
};
