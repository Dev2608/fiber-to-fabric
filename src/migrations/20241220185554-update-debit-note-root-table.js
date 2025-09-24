'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('bill_payment_detail', 'party_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    await queryInterface.addColumn('bill_payment_detail', 'party_bank', {
      type: Sequelize.STRING,
      allowNull: true,
    });

    await queryInterface.addColumn('bill_payment_detail', 'is_full_payment', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });

    await queryInterface.addColumn('bill_payment_detail', 'tds', {
      type: Sequelize.FLOAT,
      allowNull: true,
    });

    await queryInterface.addColumn('bill_payment_detail', 'round_off_amount', {
      type: Sequelize.FLOAT,
      allowNull: true,
    });

    await queryInterface.addColumn('bill_payment_detail', 'is_credited', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('debit_notes', 'is_partial_payment', {
      type: Sequelize.BOOLEAN,
      allowNull: true,
      defaultValue: false
    })

    await queryInterface.addColumn('debit_notes', 'paid_amount', {
      type: Sequelize.FLOAT,
      allowNull: true
    })

    await queryInterface.addColumn('debit_notes', 'is_paid', {
      type: Sequelize.FLOAT,
      allowNull: true
    })

    await Promise.all([
      queryInterface.addColumn('sale_bills', 'is_partial_payment', {
        type: Sequelize.BOOLEAN,
        allowNull: true,
      }),
      queryInterface.addColumn('sale_bills', 'paid_amount', {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      }),

    queryInterface.addColumn('sale_bills', 'interest_amount', {
      type: Sequelize.DECIMAL(10, 2),
      allowNull: true,
    }),

    queryInterface.addColumn('sale_bills', 'interest_paid_date', {
      type: Sequelize.DATE,
      allowNull: true,
    }),

      queryInterface.addColumn('yarn_sale_bills', 'is_partial_payment', {
        type: Sequelize.BOOLEAN,
        allowNull: true,
      }),
      queryInterface.addColumn('yarn_sale_bills', 'paid_amount', {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      }),

      queryInterface.addColumn('yarn_sale_bills', 'interest_amount', {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      }),
  
      queryInterface.addColumn('yarn_sale_bills', 'interest_paid_date', {
        type: Sequelize.DATE,
        allowNull: true,
      }),

      queryInterface.addColumn('job_gray_sale_bill', 'is_partial_payment', {
        type: Sequelize.BOOLEAN,
        allowNull: true,
      }),
      queryInterface.addColumn('job_gray_sale_bill', 'paid_amount', {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      }),

      queryInterface.addColumn('job_gray_sale_bill', 'interest_amount', {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      }),
  
      queryInterface.addColumn('job_gray_sale_bill', 'interest_paid_date', {
        type: Sequelize.DATE,
        allowNull: true,
      }),

      queryInterface.addColumn('beam_sale_bill', 'interest_amount', {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      }),
  
      queryInterface.addColumn('beam_sale_bill', 'interest_paid_date', {
        type: Sequelize.DATE,
        allowNull: true,
      }),
    ]);

  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('bill_payment_detail', 'party_id');
    await queryInterface.removeColumn('bill_payment_detail', 'party_bank');
    await queryInterface.removeColumn('bill_payment_detail', 'is_full_payment');
    await queryInterface.removeColumn('bill_payment_detail', 'tds');
    await queryInterface.removeColumn('bill_payment_detail', 'round_off_amount');
    await queryInterface.removeColumn('bill_payment_detail', 'is_credited');
    await queryInterface.removeColumn('debit_notes', 'is_partial_payment');
    await queryInterface.removeColumn('debit_notes', 'paid_amount');
    await queryInterface.removeColumn('debit_notes', 'is_paid');

    await Promise.all([
      queryInterface.removeColumn('sale_bills', 'is_partial_payment'),
      queryInterface.removeColumn('sale_bills', 'paid_amount'),
      queryInterface.removeColumn('sale_bills', 'interest_amount'),
      queryInterface.removeColumn('sale_bills', 'interest_paid_date'),

      queryInterface.removeColumn('yarn_sale_bills', 'is_partial_payment'),
      queryInterface.removeColumn('yarn_sale_bills', 'paid_amount'),
      queryInterface.removeColumn('yarn_sale_bills', 'interest_amount'),
      queryInterface.removeColumn('yarn_sale_bills', 'interest_paid_date'),

      queryInterface.removeColumn('job_gray_sale_bill', 'is_partial_payment'),
      queryInterface.removeColumn('job_gray_sale_bill', 'paid_amount'),
      queryInterface.removeColumn('job_gray_sale_bill', 'interest_amount'),
      queryInterface.removeColumn('job_gray_sale_bill', 'interest_paid_date'),

      queryInterface.removeColumn('beam_sale_bill', 'interest_amount'),
      queryInterface.removeColumn('beam_sale_bill', 'interest_paid_date'),
    ]);
  }
};
