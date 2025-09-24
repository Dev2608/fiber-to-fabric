'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('bill_payments', {
        id : {
            type : Sequelize.INTEGER,
            primaryKey : true,
            autoIncrement : true
        },
        bill_id : {
            type : Sequelize.INTEGER,
            allowNull : true,
        },
        bill_no : {
            type : Sequelize.STRING,
            allowNull : true,
        },
        model : {
            type : Sequelize.STRING,
            allowNull : true,
        },
        supplier_id : {
            type : Sequelize.INTEGER,
            allowNull : true,
        },
        company_id : {
            type : Sequelize.INTEGER,
            allowNull : true,
        }, 
        created_by : {
            type : Sequelize.INTEGER,
            allowNull : true
        },
        deletedAt : {
            type : Sequelize.DATE,
            allowNull : true
        },
        amount : {
            type : Sequelize.DECIMAL(10,2),
            allowNull : true
        },
        net_amount : {
            type : Sequelize.DECIMAL(10,2),
            allowNull : true
        },
        bill_date : {
            type : Sequelize.DATE,
            allowNull : true
        },
        due_date :{
          type : Sequelize.DATE,
          allowNull : true
        },
        part_payment : {
            type : Sequelize.DECIMAL(10,2),
            allowNull : true
        },
        tds : {
            type : Sequelize.DECIMAL(10,2),
            allowNull : true
        },
        less_percentage : {
            type : Sequelize.DECIMAL(10,2),
            allowNull : true
        },
        plus_percentage : {
            type : Sequelize.DECIMAL(10,2),
            allowNull : true
        },
        is_paid : {
            type : Sequelize.BOOLEAN,
            allowNull : true
        },
        bill_payment_detail_id : {
            type : Sequelize.INTEGER,
            allowNull : true
        },
        createdAt : {
            type : Sequelize.DATE,
            allowNull : true,
            defaultValue : Sequelize.NOW
        },
        updatedAt : {
            type : Sequelize.DATE,
            allowNull : true,
            defaultValue : Sequelize.NOW
        }
    })

    await queryInterface.createTable('bill_payment_detail', {
       id : {
           type : Sequelize.INTEGER,
           primaryKey : true,
           autoIncrement : true
       }, 
       supplier_id : {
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
       bank_id : {
           type : Sequelize.INTEGER,
           allowNull : true
       },
       cheque_no : {
           type : Sequelize.STRING,
           allowNull : true
       },
       cheque_date : {
           type : Sequelize.DATE,
           allowNull : true
       }, 
       total_amount : {
           type : Sequelize.DECIMAL(10,2),
           allowNull : true
       },
       voucher_no : {
           type : Sequelize.STRING,
           allowNull : true
       },
      remark : {
          type : Sequelize.STRING,
          allowNull : true
      },
      is_passbook_entry : {
          type : Sequelize.BOOLEAN,
          allowNull : true,
          defaultValue : false
      },
       deletedAt : {
           type : Sequelize.DATE,
           allowNull : true
       },
       createdAt : {
           type : Sequelize.DATE,
           allowNull : true,
           defaultValue : Sequelize.NOW
       },
       updatedAt : {
           type : Sequelize.DATE,
           allowNull : true,
           defaultValue : Sequelize.NOW
       }
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('bill_payments')
    await queryInterface.dropTable('bill_payment_detail')
  }
};
