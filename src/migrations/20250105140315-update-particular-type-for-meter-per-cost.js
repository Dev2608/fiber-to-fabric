"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {

    await queryInterface.addColumn("passbook_particular_type", "is_main", {
      type: Sequelize.BOOLEAN,
      allowNull: true,
    });

    await queryInterface.addColumn("passbook_particular_type", "label", {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: false,
    });

    await queryInterface.changeColumn("passbook_particular_type", "company_id", {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    const PARTICULAR_OPTIONS = [
      {
        label: "BROKERAGE AND CHECKING",
        particular_name: "brokerage_and_checking",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "CASH SALARY PAID",
        particular_name: "cash_salary_paid",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "CC/OD INTEREST",
        particular_name: "cc_od_interest",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "CLAIM EXPENSE",
        particular_name: "claim_expenses",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "ELECTRIC",
        particular_name: "electric",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "GAS",
        particular_name: "gas",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "INSURANCE AND TAXES",
        particular_name: "insurance_and_taxes",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "INTEREST PAID",
        particular_name: "interest_paid",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "INTEREST RECEIVED",
        particular_name: "interest_received",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "LOAN INTEREST",
        particular_name: "loan_interest",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "MACHINERY EXPENSES",
        particular_name: "machinery_expenses",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "MILLGINE AND OIL",
        particular_name: "millgine_and_oil",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "MISCELLANEOUS",
        particular_name: "miscellaneous",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "OFFICE EXPENSES",
        particular_name: "office_expenses",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "OTHER INCOME",
        particular_name: "other_income",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "PETROL AND PHONE",
        particular_name: "petrol_and_phone",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "POWER BILL",
        particular_name: "power_bill",
        is_cost_per_meter: true,
        head: "ADMINISTRATIVE EXPENSE",

        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "CGST",
        particular_name: "cgst",
        is_cost_per_meter: false,
        head: "CGST",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "CHARGES",
        particular_name: "charges",
        is_cost_per_meter: false,
        head: "",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "FALSE ENTRY",
        particular_name: "false_entry",
        is_cost_per_meter: false,
        head: "",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "IGST",
        particular_name: "igst",
        is_cost_per_meter: false,
        head: "IGST",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "PAYMENT",
        particular_name: "payment",
        is_cost_per_meter: false,
        head: "",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "SELF",
        particular_name: "self",
        is_cost_per_meter: false,
        head: "CASH ON HAND",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "SGST",
        particular_name: "sgst",
        is_cost_per_meter: false,
        head: "SGST",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "SUSPENSE ACCOUNT",
        particular_name: "suspense_account",
        is_cost_per_meter: false,
        head: "",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
      {
        label: "TOTAL WAGES AND ADVANCES",
        particular_name: "total_wages_and_advances",
        is_cost_per_meter: false,
        head: "ADMINISTRATIVE EXPENSE",
        createdAt: new Date(),
        updatedAt: new Date(),
        is_main: true,
      },
    ];

    await queryInterface.bulkInsert(
      "passbook_particular_type",
      PARTICULAR_OPTIONS,
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("passbook_particular_type", null, {});
    await queryInterface.removeColumn("passbook_particular_type", "is_main");
    await queryInterface.removeColumn("passbook_particular_type", "label");
  },
};
