'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('yarn_sales', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      challan_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      vehicle_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      yarn_company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      bill_status: {
        type: Sequelize.STRING,
        allowNull: true,
        defaultValue: 'Pending'
      },
      cartoon: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      kg: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    });

    await queryInterface.createTable('job_works', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      supplier_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      challan_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      vehicle_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      hsn_no: {
        type: Sequelize.STRING,
        allowNull: true
      },
      quantity: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      kg: {
        type: Sequelize.FLOAT,
        allowNull: true
      },
      company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      bill_status: {
        type: Sequelize.STRING,
        allowNull: true
      },
      yarn_company_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW
      }
    });

    // await queryInterface.createTable('beam_sales', {
    //   id: {
    //     allowNull: false,
    //     autoIncrement: true,
    //     primaryKey: true,
    //     type: Sequelize.INTEGER
    //   },
    //   company_id: {
    //     type: Sequelize.INTEGER,
    //     allowNull: true
    //   },
    //   created_by: {
    //     type: Sequelize.INTEGER,
    //     allowNull: true
    //   },
    //   challan_no: {
    //     type: Sequelize.STRING,
    //     allowNull: true
    //   },
    //   vehicle_no: {
    //     type: Sequelize.STRING,
    //     allowNull: true
    //   },
    //   supplier_id: {
    //     type: Sequelize.INTEGER,
    //     allowNull: true
    //   },
    //   machine_name: {
    //     type: Sequelize.STRING,
    //     allowNull: true
    //   },
    //   quality_id: {
    //     type: Sequelize.INTEGER,
    //     allowNull: true
    //   },
    //   warp_denier_id: {
    //     type: Sequelize.INTEGER,
    //     allowNull: true
    //   },
    //   beam_type: {
    //     type: Sequelize.STRING,
    //     allowNull: true
    //   },
    //   vehicle_id: {
    //     type: Sequelize.INTEGER,
    //     allowNull: true
    //   },
    //   bill_status: {
    //     type: Sequelize.STRING,
    //     allowNull: true
    //   },
    //   createdAt: {
    //     allowNull: false,
    //     type: Sequelize.DATE,
    //     defaultValue: Sequelize.NOW
    //   },
    //   updatedAt: {
    //     allowNull: false,
    //     type: Sequelize.DATE,
    //     defaultValue: Sequelize.NOW
    //   }
    // });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('yarn_sales');
    await queryInterface.dropTable('job_works');
    // await queryInterface.dropTable('beam_sales');
  }
};
