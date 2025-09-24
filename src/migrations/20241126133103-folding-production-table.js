'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('folding_users_reports', {
      id : {
        type : Sequelize.INTEGER,
        allowNull : true,
        autoIncrement : true,
        primaryKey : true
      },
      user_id : {
        type : Sequelize.INTEGER,
        allowNull : true
      },
      company_id : {
        type : Sequelize.INTEGER,
        allowNull : true
      },
      created_by : {
        type : Sequelize.INTEGER,
        allowNull : true
      },
      taka_no : {
        type : Sequelize.INTEGER,
        allowNull : true
      },
      inhouse_production_id : {
        type : Sequelize.INTEGER,
        allowNull : true
      },
      machine_no : {
        type : Sequelize.INTEGER,
        allowNull : true
      },
      machine_name  : {
        type : Sequelize.STRING,
        allowNull : true
      },
      beam_load_id : {
        type : Sequelize.INTEGER,
        allowNull : true
      },
      is_paid : {
        type : Sequelize.BOOLEAN,
        allowNull : true,
        defaultValue : false
      },
      createdAt : {
        type : Sequelize.DATE,
        allowNull : true
      },
      updatedAt : {
        type : Sequelize.DATE,
        allowNull : true
      },
      deletedAt : {
        type : Sequelize.DATE,
        allowNull : true
      },
      day_meter : {
        type : Sequelize.FLOAT,
        allowNull : true
      },
      night_meter : {
        type : Sequelize.FLOAT,
        allowNull : true
       }
    })

    await queryInterface.addColumn('inhouse_production', 'is_folding', {
      type : Sequelize.BOOLEAN,
      allowNull : true,
      defaultValue : false
    })

    await queryInterface.addColumn('inhouse_production', 'folding_user_id', {
      type : Sequelize.INTEGER,
      allowNull : true,
    })

    await queryInterface.addColumn('inhouse_production', 'notes', {
      type : Sequelize.TEXT,
      allowNull : true,
    })

    await queryInterface.addColumn('inhouse_production', 'extra_meter', {
      type : Sequelize.FLOAT,
      allowNull : true,
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('folding_users_reports')
    await queryInterface.removeColumn('inhouse_production', 'is_folding')
  }
};
