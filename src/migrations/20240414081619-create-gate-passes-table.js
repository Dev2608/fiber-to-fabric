'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create Gate Pass table
    await queryInterface.createTable('gate_pass', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      sr_no: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      company_id : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by : {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      person_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      company_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      gate_pass_date: {
        type: Sequelize.DATE,
        allowNull: false
      },
      is_returnable: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      status: {
        type: Sequelize.ENUM('received', 'pending'),
        allowNull: false,
        defaultValue: 'pending'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Create Gate Pass Details table
    await queryInterface.createTable('gate_pass_details', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      gate_pass_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      particular: {
        type: Sequelize.STRING,
        allowNull: false
      },
      piece: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      quality: {
        type: Sequelize.FLOAT,
        allowNull: false
      },
      problem_in_material: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Drop Gate Pass Details table
    await queryInterface.dropTable('gate_pass_details');
    // Drop Gate Pass table
    await queryInterface.dropTable('gate_pass');
  }
};
