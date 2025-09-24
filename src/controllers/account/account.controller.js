const Joi = require("joi");
const catchAsync = require("../../utils/catchAsync");
const models = require("../../models");
const { Op, where, fn, col } = require("sequelize");
const pagination = require("../../utils/pagination");
const permissionController = require("../permission.controller");
const { ApiResponse } = require("../../utils/apiResponse");
const ApiError = require("../../utils/apiError");
const { calculateEMISchedule, getPaymentStatementVoucherNo } = require("../../services/company.service");
const { HttpStatusCode } = require("axios");
const { rest, includes, cond, get } = require("lodash");
const { accountService, employeService, userService } = require("../../services");
const { getYearRange, getWorkbasisSalaryReport, getMonthlySalaryReportForVehicle, getDateRangesForHalfMonthPair, getBeamPasariaSalaryReport, getBeamWarperSalaryReport, generateMonthlyObjectsWithParticularNames, updateParticularList } = require("../../services/account/account.service");
const sequelize = require("sequelize");
const inhouse_production = require("../../models/inhouse_production");
const { createDateRange } = require("../../utils/fromAndToParser");
const moment = require("moment");
const { getSQLCondition } = require("../../middleware/admin.middleware");
const { CREDIT_NOTE_TYPE, DEBIT_NOTE_TYPE } = require("../../constants/vars");
const _ = require("lodash");

const passbookStatement = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: 'passbook-audit',
    opration: "create",
    user_id,
    company_id
  })

  if (!permission) {
    throw new ApiError(403, "You don't have permission to passbook statement")
  }


  const passbookAuditSchema = Joi.object({
    is_cost_per_meter: Joi.boolean().default(false),
    particular_type: Joi.string().required(),
    is_withdraw: Joi.boolean().default(false),
    company_bank_id: Joi.number().integer().optional().allow(null),
    cheque_no: Joi.string().optional().allow(null),
    cheque_date: Joi.date().optional().allow(null),
    voucher_no: Joi.string().optional().allow(null),
    voucher_date: Joi.date().optional().allow(null),
    amount: Joi.number().precision(2).required(),
    remarks: Joi.string().optional().allow(null),
    is_one_way: Joi.boolean().default(false),
    passbook_entry: Joi.boolean().default(false),
    createdAt: Joi.date().optional().allow(null),
  });

  let { error, value } = passbookAuditSchema.validate(req.body)

  if (error) {
    throw new ApiError(400, error)
  }

  if (value.amount <= 0) {
    throw new ApiError(400, "Amount must be greater than 0")
  }

  if (!await models.company_bank_details.findOne({ where: { id: value.company_bank_id, company_id } })) {
    throw new ApiError(400, "Company bank details not found")
  }

  if (value.is_withdraw && value.passbook_entry) {
    await models.company_bank_details.update({
      balance: models.sequelize.literal(`balance - ${value.amount}`)
    }, {
      where: {
        id: value.company_bank_id
      }
    })
  } else if (!value.is_withdraw && value.passbook_entry) {
    await models.company_bank_details.update({
      balance: models.sequelize.literal(`balance + ${value.amount}`)
    }, {
      where: {
        id: value.company_bank_id
      }
    })
  } else { }

  const bankDetail = await models.company_bank_details.findOne({ where: { id: value.company_bank_id, company_id } })

  const audit = await models.passbook_audit.create({ ...value, balance: bankDetail.balance, company_id, created_by: user_id, is_verified: true })

  res.locals.messages = "Passbook statement created successfully"
  res.status(200).json(new ApiResponse(200, audit, "Passbook statement created successfully"))
})

const passbookStatementList = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  let { page, pageSize, from, to, search, company_bank_id, sortOn, sortOrder, particular_type, passbook_entry, is_delete, bank_reconciliation, voucher_date, cheque_date } = req.query

  if (is_delete === 'true') is_delete = 1
  else is_delete = 0

  let condition = {
    company_id
  }

  if(voucher_date){
    condition.voucher_date = createDateRange(voucher_date, voucher_date)
  }

  if(cheque_date){
      condition.cheque_date = createDateRange(cheque_date, cheque_date)
  }

  if (+bank_reconciliation) {
    condition.is_verified = false
  }

  if (from) {
    from = moment(from, "YYYY-MM").startOf("month").format("YYYY-MM-DD");
    to = moment(from, "YYYY-MM").endOf("month").format("YYYY-MM-DD");
  }

  if (from && to) {
    condition.createdAt = createDateRange(from, to)
  }

  if (passbook_entry) {
    condition.passbook_entry = passbook_entry
  }

  if (particular_type) {
    condition.particular_type = particular_type
  }

  if (search) {
    condition[Op.or] = [
      { particular_type: { [Op.like]: `%${search}%` } },
      { is_withdraw: { [Op.like]: `%${search}%` } },
      { company_bank_id: { [Op.like]: `%${search}%` } },
      { cheque_no: { [Op.like]: `%${search}%` } },
      { cheque_date: { [Op.like]: `%${search}%` } },
      { voucher_no: { [Op.like]: `%${search}%` } },
      { voucher_date: { [Op.like]: `%${search}%` } },
      { amount: { [Op.like]: `%${search}%` } },
      { remarks: { [Op.like]: `%${search}%` } },
      { is_one_way: { [Op.like]: `%${search}%` } },
      { is_verified: { [Op.like]: `%${search}%` } },
      { passbook_entry: { [Op.like]: `%${search}%` } }
    ]
  }

  if (company_bank_id) {
    condition.company_bank_id = company_bank_id
  }

  if (is_delete) {
    condition.deletedAt = {
      [Op.ne]: null
    }
  }

  const query = {
    where: condition,
    include: [
      {
        model: models.company_bank_details
      },
      {
        model: models.users
      }
    ],
    paranoid: !is_delete
  }
  sortOn = sortOn || "id"
  sortOrder = sortOrder || "desc"
  const passbookAudit = await models.passbook_audit.findAll(pagination({ ...query, order: [[sortOn, sortOrder]] }, { page, pageSize }))
  const count = await models.passbook_audit.count(query)

  const totalWithdraw = await models.passbook_audit.findOne({
    attributes: [[fn('SUM', col('amount')), 'totalWithdrawAmount']],
    where: {
      ...condition,
      is_withdraw: true
    },
  });

  // Sum of amounts where is_withdraw is false
  const totalNonWithdraw = await models.passbook_audit.findOne({
    attributes: [[fn('SUM', col('amount')), 'totalDeposit']],
    where: {
      ...condition,
      is_withdraw: false
    },
  });



  const totalAmount = totalWithdraw.dataValues.totalWithdrawAmount;
  const totalDeposit = totalNonWithdraw.dataValues.totalDeposit;
  const closingBalance = passbookAudit[0]?.company_bank_detail?.balance || 0;
  res.status(200).json(new ApiResponse(200, { rows: passbookAudit, count, totalAmount, totalDeposit, closingBalance }, "Passbook statement created successfully"))
})

const updatePassbookStatement = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const { id } = req.params

  const permission = await permissionController.checkPermissionGranted({
    user_id,
    company_id,
    sub_module: "passbook-audit",
    opration: "update"
  })

  const updatePassbookAuditSchema = Joi.object({
    is_cost_per_meter: Joi.boolean().optional(),
    particular_type: Joi.string().optional(),
    is_withdraw: Joi.boolean().optional(),
    company_bank_id: Joi.number().integer().optional().allow(null),
    cheque_no: Joi.string().optional().allow(null),
    cheque_date: Joi.date().optional().allow(null),
    voucher_no: Joi.string().optional().allow(null),
    voucher_date: Joi.date().optional().allow(null),
    amount: Joi.number().precision(2).optional(),
    remarks: Joi.string().optional().allow(null),
    is_verified: Joi.boolean().optional(),
    is_bank_reconciliation: Joi.boolean().optional(),
    is_confirm: Joi.boolean().optional(),
  });

  const { error, value } = updatePassbookAuditSchema.validate(req.body);
  if (error) {
    throw new ApiError(400, error.details[0].message);
  }

  const passbookAudit = await models.passbook_audit.findOne({
    where: { id, company_id }
  })

  if (!passbookAudit) {
    throw new ApiError(404, "Passbook statement not found")
  }

  if (value.is_bank_reconciliation) {
    value.able_to_revert = true
  }
  if (passbookAudit.company_bank_id != value.company_bank_id) {
    if (passbookAudit.is_withdraw) {
      await models.company_bank_details.update({
        balance: models.sequelize.literal(`balance + ${passbookAudit.amount}`)
      }, {
        where: {
          id: passbookAudit.company_bank_id
        }
      })

      await models.company_bank_details.update({
        balance: models.sequelize.literal(`balance - ${passbookAudit.amount}`)
      }, {
        where: {
          id: value.company_bank_id
        }
      })
    } else {
      await models.company_bank_details.update({
        balance: models.sequelize.literal(`balance - ${passbookAudit.amount}`)
      }, {
        where: {
          id: passbookAudit.company_bank_id
        }
      })

      await models.company_bank_details.update({
        balance: models.sequelize.literal(`balance + ${passbookAudit.amount}`)
      }, {
        where: {
          id: value.company_bank_id ?? passbookAudit.company_bank_id
        }
      })
    }
  }

  await models.passbook_audit.update({
    ...value
  }, { where: { id } })
  res.status(200).json(new ApiResponse(200, undefined, "Passbook statement updated successfully"))
})

const revertPassbookStatement = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const audit_id = req.params.id // passbook id 
  const is_delete = +req.query.is_delete

  const permission = await permissionController.checkPermissionGranted({
    sub_module: 'passbook-audit',
    opration: "delete",
    user_id,
    company_id
  })

  if (!permission) {
    throw new ApiError(403, "You don't have permission to passbook statement")
  }


  // get voucher no
  let voucher_no = await getPaymentStatementVoucherNo(company_id)
  const transaction = await models.sequelize.transaction();

  let passbookAudit = await models.passbook_audit.findOne({
    where: { id: audit_id, company_id }, transaction
  })

  if (!passbookAudit) {
    throw new ApiError(404, "Passbook statement not found")
  }

  let { id: passbook_id, voucher_no: voucherNo, ...rest } = passbookAudit.dataValues

  if (!is_delete && passbookAudit.is_revert) {
    throw new ApiError(400, "Passbook statement already reverted")
  }


  if (is_delete) {
    await models.passbook_audit.destroy({
      where: {
        id: passbookAudit.id
      }, transaction
    })
  }
  const bankDetail = await models.company_bank_details.findOne({
    where: { id: passbookAudit.company_bank_id }, transaction
  }, { transaction })

  const updateAmount = passbookAudit.is_withdraw
    ? bankDetail.balance + passbookAudit.amount
    : bankDetail.balance - passbookAudit.amount;

  if (!is_delete) {
    await models.passbook_audit.update({
      able_to_revert: false
    }, {
      where: {
        id: passbookAudit.id
      },
      transaction
    })

    await models.passbook_audit.create({
      ...rest,
      is_withdraw: !passbookAudit.is_withdraw,
      voucher_no,
      company_id,
      balance: updateAmount,
      is_reverted: true,
      able_to_revert: false
    }, { transaction })

    if (passbookAudit.is_bill_created) {
      const parts = voucher_no.split('-');
      const numberPart = parseInt(parts[1], 10); // Extract and convert the number part
      const nextNumber = numberPart + 1;
      const newUnverifiedPassbookAudit = await models.passbook_audit.create({
        ...rest,
        is_withdraw: passbookAudit.is_withdraw,
        voucher_no: `${parts[0]}-${nextNumber}`,
        company_id,
        is_reverted: false,
        able_to_revert: true,
        is_verified: false,
        balance: bankDetail.balance
      }, { transaction })

      const results = await models.bill_payment_detail.update({
        passbook_id: newUnverifiedPassbookAudit.id
      }, {
        where: {
          passbook_id: passbookAudit.id,
          company_id
        },
        transaction
      })

      console.log(results)
    }
  }


  if (!passbookAudit.is_bill_created || is_delete) {
    await models.company_bank_details.update(
      {
        balance: updateAmount,
      },
      {
        where: {
          id: passbookAudit.company_bank_id,
        },
        transaction
      }
    );
  }

  // delete bill payment entry 
  if (is_delete && passbookAudit.is_bill_created) {
    const billPaymentDetail = await models.bill_payment_detail.findOne({
      where: {
        passbook_id: req.params.id,
        company_id
      },
      include: [{
        model: models.bill_payments
      }]
    })

    if (billPaymentDetail) {

      for (let bill_payment of billPaymentDetail.bill_payments) {
        let paid_amount = bill_payment.paid_amount

        const bill = await models[bill_payment.model].findOne({
          where: {
            id: bill_payment.bill_id
          },
          transaction
        })

        const new_paid_amount = Number(bill.paid_amount) - Number(paid_amount)

        await models[bill_payment.model].update({
          paid_amount: new_paid_amount,
          is_paid: new_paid_amount >= bill.net_amount ? true : false
        }, {
          where: {
            id: bill_payment.bill_id
          },
          transaction
        })
      }


      await models.bill_payment_detail.destroy({
        where: {
          passbook_id: req.params.id,
          company_id
        },
        transaction
      })

      await models.bill_payments.destroy({
        where: {
          bill_payment_detail_id: billPaymentDetail.id,
          company_id
        },
        transaction
      })
    }
  }


  // update bank balance of to mention bank id
  const contractStatement = await models.payment_contract.findOne({
    where: { passbook_audit_id: passbookAudit.id }, transaction
  })

  if (contractStatement) {
    await models.company_bank_details.update(
      {
        balance: models.sequelize.literal(`balance + ${passbookAudit.amount}`),
      },
      {
        where: {
          id: contractStatement.to_bank_id,
        },
        transaction
      }
    );

    await models.payment_contract.destroy({
      where: { passbook_audit_id: passbookAudit.id },
      transaction
    })
  }

  const openingBalance = await models.opening_balance_audit.findOne({
    where: { passbook_audit_id: passbookAudit.id }, transaction
  })

  if (openingBalance) {
    await models.company_bank_details.update(
      {
        balance: openingBalance.amount,
      },
      {
        where: {
          id: openingBalance.bank_id,
        },
        transaction
      }
    )
    await models.opening_balance_audit.destroy({
      where: { passbook_audit_id: passbookAudit.id }, transaction
    })
  }

  if (passbookAudit.advance_salary_report_id) {
    await models.advance_salary_reports.destroy({
      where: {
        id: passbookAudit.advance_salary_report_id,
        company_id
      },
      transaction
    })
  }


  // create 2 entry one is for 

  await transaction.commit()
  res.locals.message = "Passbook statement reverted successfully"
  res.status(200).json(new ApiResponse(200, undefined, "Passbook statement reverted successfully"))
})

const deletePassbookStatement = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const audit_id = req.params.id // passbook id 
  const is_delete = +req.query.is_delete
})

const cashbookStatement = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: 'cashbook-audit',
    opration: "create",
    user_id,
    company_id
  })

  if (!permission) {
    throw new ApiError(403, "You don't have permission to cashbook statement")
  }


  const cashbookAuditSchema = Joi.object({
    is_cost_per_meter: Joi.boolean().default(false),
    particular_type: Joi.string().required(),
    is_withdraw: Joi.boolean().default(false),
    company_bank_id: Joi.number().integer().optional().allow(null),
    cheque_no: Joi.string().optional().allow(null),
    cheque_date: Joi.date().optional().allow(null),
    voucher_no: Joi.string().optional().allow(null),
    voucher_date: Joi.date().optional().allow(null),
    amount: Joi.number().precision(2).required(),
    remarks: Joi.string().optional().allow(null),
    is_one_way: Joi.boolean().default(false),
    cashbook_entry: Joi.boolean().default(false),
    createdAt: Joi.date().optional().allow(null),
  });

  let { error, value } = cashbookAuditSchema.validate(req.body)

  if (error) {
    throw new ApiError(400, error)
  }

  if (value.amount <= 0) {
    throw new ApiError(400, "Amount must be greater than 0")
  }

  //   get last cashbook entry and get balance from 

  let lastCashbookEntry = await models.cashbook_audit.findOne({
    where: {
      company_id
    },
    order: [['createdAt', 'DESC']]
  })

  if (!lastCashbookEntry) {
    lastCashbookEntry = {}
    lastCashbookEntry.balance = 0
  }

  value.balance = value.is_withdraw ? lastCashbookEntry.balance - value.amount : lastCashbookEntry.balance + value.amount

  const audit = await models.cashbook_audit.create({ ...value, company_id, created_by: user_id, is_manually_created: true })

  res.locals.messages = "cashbook statement created successfully"
  res.status(200).json(new ApiResponse(200, audit, "cashbook statement created successfully"))
})

const updateCashbookStatement = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: 'cashbook-audit',
    opration: "update",
    user_id,
    company_id
  })

  if (!permission) {
    throw new ApiError(403, "You don't have permission to cashbook statement")
  }

  const cashbookAuditSchema = Joi.object({
    id: Joi.number().integer().optional(),
    particular_type: Joi.string().optional(),
    company_bank_id: Joi.number().integer().optional(),
    voucher_date: Joi.date().optional(),
    amount: Joi.number().precision(2).optional(),
    remarks: Joi.string().optional(),
    is_verified: Joi.boolean().optional(),
  });

  let { error, value } = cashbookAuditSchema.validate(req.body)

  if (error) {
    throw new ApiError(400, error)
  }

  const cashBookDetail = await models.cashbook_audit.findOne({
    where: { id: value.id, company_id }
  })

  let balance = cashBookDetail.balance
  if (value.amount) {
    const new_balance = cashBookDetail.is_withdraw ? cashBookDetail.balance + cashBookDetail.amount : cashBookDetail.balance - cashBookDetail.amount
    balance = cashBookDetail.is_withdraw ? new_balance - value.amount : new_balance - value.amount
  }


  await models.cashbook_audit.update({
    ...value, balance
  }, {
    where: {
      id: value.id
    }
  })

  res.locals.messages = "cashbook statement updated successfully"
  res.status(200).json(new ApiResponse(200, undefined, "cashbook statement updated successfully"))
})

const cashbookStatementList = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  let { page, pageSize, from, to, search, company_bank_id, sortOn, sortOrder, particular_type, is_delete } = req.query
  let condition = {
    company_id
  }

  if (is_delete === 'true') is_delete = 1
  else is_delete = 0


  if (is_delete) {
    condition.deletedAt = {
      [Op.ne]: null
    }
  }

  if (from && !to) {
    from = moment(from, "YYYY-MM").startOf("month").format("YYYY-MM-DD");
    to = moment(from, "YYYY-MM").endOf("month").format("YYYY-MM-DD");
  }

  if (particular_type) {
    condition.particular_type = particular_type
  }

  if (from && to) {
    condition.createdAt = createDateRange(from, to)
  }

  if (search) {
    condition[Op.or] = [
      { particular_type: { [Op.like]: `%${search}%` } },
      { is_withdraw: { [Op.like]: `%${search}%` } },
      { company_bank_id: { [Op.like]: `%${search}%` } },
      { cheque_no: { [Op.like]: `%${search}%` } },
      { cheque_date: { [Op.like]: `%${search}%` } },
      { voucher_no: { [Op.like]: `%${search}%` } },
      { voucher_date: { [Op.like]: `%${search}%` } },
      { amount: { [Op.like]: `%${search}%` } },
      { remarks: { [Op.like]: `%${search}%` } },
      { is_one_way: { [Op.like]: `%${search}%` } },
      { is_verified: { [Op.like]: `%${search}%` } },
      { cashbook_entry: { [Op.like]: `%${search}%` } }
    ]
  }

  if (company_bank_id) {
    condition.company_bank_id = company_bank_id
  }

  const query = {
    where: condition,
    paranoid: !is_delete,
    include: [
      {
        model: models.bill_interest_paid_audit,
        include: [{
          model: models.parties,
        }],
        required: false
      }
    ]
  }
  sortOn = sortOn || "id"
  sortOrder = sortOrder || "desc"
  const cashbookAudit = await models.cashbook_audit.findAll(pagination({ ...query, order: [[sortOn, sortOrder]] }, { page, pageSize }))
  const count = await models.cashbook_audit.count(query)

  const totalWithdraw = await models.cashbook_audit.findOne({
    attributes: [[fn('SUM', col('amount')), 'totalWithdrawAmount']],
    where: {
      ...condition,
      is_withdraw: true
    },
  });

  // Sum of amounts where is_withdraw is false
  const totalNonWithdraw = await models.cashbook_audit.findOne({
    attributes: [[fn('SUM', col('amount')), 'totalDeposit']],
    where: {
      ...condition,
      is_withdraw: false
    },
  });



  const totalAmount = totalWithdraw.dataValues.totalWithdrawAmount;
  const totalDeposit = totalNonWithdraw.dataValues.totalDeposit;
  res.status(200).json(new ApiResponse(200, { rows: cashbookAudit, count, totalAmount, totalDeposit }, "cashbook statement created successfully"))
})

const cashbookStatementById = catchAsync(async (req, res) => {
  const id = req.params.id
  const company_id = req.query.company_id
  const condition = {
    company_id,
    id
  }
  const cashbookAudit = await models.cashbook_audit.findOne({
    where: condition,
    include: [
      {
        model: models.company_bank_details
      }
    ]
  })
  res.status(200).json(new ApiResponse(200, cashbookAudit, "cashbook statement created successfully"))
})

const revertCashbookStatement = catchAsync(async (req, res) => {

  const company_id = req.query.company_id
  const user_id = req.user.id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: 'cashbook-audit',
    opration: "delete",
    user_id,
    company_id
  })

  if (!permission) {
    throw new ApiError(403, "You don't have permission to cashbook statement")
  }

  const is_delete = req.query.is_delete
  const newVoucherNo = await getPaymentStatementVoucherNo(company_id)

  const transaction = await models.sequelize.transaction();
  const cashbookAudit = await models.cashbook_audit.findOne({ where: { company_id, id: req.params.id }, transaction })

  if (!cashbookAudit) {
    throw new ApiError(HttpStatusCode.NotFound, "Cashbook not found")
  }

  let { id, is_withdraw, voucher_no, ...rest } = cashbookAudit.dataValues

  await models.cashbook_audit.update({
    able_to_revert: false
  }, { where: { company_id, id: req.params.id }, transaction })

  const newCashbookEntry = await models.cashbook_audit.create({
    ...rest,
    is_withdraw: !is_withdraw,
    is_reverted: true,
    able_to_revert: false,
    voucher_no: newVoucherNo,
    amount: cashbookAudit.amount,
    balance: is_withdraw ? cashbookAudit.balance + cashbookAudit.amount : cashbookAudit.balance - cashbookAudit.amount,
  }, { transaction })

  const wastageSaleReport = await models.wastage_sale_reports.findOne({ where: { cashbook_audit_id: cashbookAudit.id }, transaction })

  if (cashbookAudit.advance_salary_report_id) {
    await models.advance_salary_reports.destroy({
      where: {
        id: cashbookAudit.advance_salary_report_id,
        company_id
      },
      transaction
    })
  }


  if (cashbookAudit.is_interest_paid || cashbookAudit.is_bill_created) {
    const parts = newVoucherNo.split('-');
    const numberPart = parseInt(parts[1], 10); // Extract and convert the number part
    const nextNumber = numberPart + 1;
    const newCashbookEntry = await models.cashbook_audit.create({
      ...rest,
      is_withdraw: is_withdraw,
      is_verified: false,
      is_reverted: false,
      able_to_revert: true,
      voucher_no: `V-${nextNumber}`,
      amount: cashbookAudit.amount,
      balance: cashbookAudit.balance
    }, { transaction })

    if (cashbookAudit.is_interest_paid) {
      await models.bill_interest_paid_audit.update({
        cashbook_id: newCashbookEntry.id
      }, {
        where: {
          cashbook_id: cashbookAudit.id,
          company_id
        },
        transaction
      })
    }


    if (cashbookAudit.is_bill_created) {
      await models.bill_payment_detail.update({
        cashbook_id: newCashbookEntry.id
      }, {
        where: {
          cashbook_id: cashbookAudit.id,
          company_id
        },
        transaction
      })
    }

  }

  await transaction.commit()
  res.status(200).json(new ApiResponse(200, newCashbookEntry, "Cashbook reverted successfully"))
})

const deleteCashbookStatement = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: 'cashbook-audit',
    opration: "delete",
    user_id,
    company_id
  })

  if (!permission) {
    throw new ApiError(403, "You don't have permission to cashbook statement")
  }

  const transaction = await models.sequelize.transaction();
  const cashbookAudit = await models.cashbook_audit.findOne({ where: { company_id, id: req.params.id } })
  if (!cashbookAudit) {
    throw new ApiError(HttpStatusCode.NotFound, "Cashbook not found")
  }

  // if cashbookAudit interest paid then revert change on bill
  if (cashbookAudit.is_interest_paid) {
    const billInterestPaidAudit = await models.bill_interest_paid_audit.findAll({ where: { cashbook_id: req.params.id, company_id, is_reverted: false } })

    if (billInterestPaidAudit.length) {
      for (let value of billInterestPaidAudit) {
        await models[value.model].update({
          interest_amount: 0,
          interest_paid_date: null
        }, {
          where: {
            id: value.bill_id
          },
          transaction
        })
      }
    }

    await models.bill_interest_paid_audit.update({
      is_reverted: true
    }, {
      where: {
        cashbook_id: req.params.id,
        company_id
      },
      transaction
    })
  }


  if (cashbookAudit.is_bill_created) {
    const billPaymentDetail = await models.bill_payment_detail.findOne({
      where: {
        cashbook_id: req.params.id,
        company_id
      },
      include: [{
        model: models.bill_payments
      }]
    })

    if (billPaymentDetail) {

      for (let bill_payment of billPaymentDetail.bill_payments) {
        let paid_amount = bill_payment.paid_amount

        const bill = await models[bill_payment.model].findOne({
          where: {
            id: bill_payment.bill_id
          },
          transaction
        })

        const new_paid_amount = Number(bill.paid_amount) - Number(paid_amount)

        await models[bill_payment.model].update({
          paid_amount: new_paid_amount,
          is_paid: new_paid_amount >= bill.net_amount ? true : false
        }, {
          where: {
            id: bill_payment.bill_id
          },
          transaction
        })
      }


      await models.bill_payment_detail.destroy({
        where: {
          cashbook_id: req.params.id,
          company_id
        },
        transaction
      })

      await models.bill_payments.destroy({
        where: {
          bill_payment_detail_id: billPaymentDetail.id,
          company_id
        },
        transaction
      })
    }
  }

  await models.cashbook_audit.destroy({
    where: {
      id: req.params.id,
      company_id
    },
    transaction
  })

  await transaction.commit()

  res.locals.message = "cashbook statement deleted successfully"
  res.status(200).json(new ApiResponse(200, undefined, "cashbook statement deleted successfully"))
})

const createJournalVoucher = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: 'journal-voucher',
    opration: "create",
    user_id,
    company_id
  })

  if (!permission) {
    throw new ApiError(403, "You don't have permission to create journal voucher")
  }

  const t = await models.sequelize.transaction();
  const journalPaymentVoucherValidationSchema = Joi.object({
    from_particular: Joi.string().allow(null),
    to_particular: Joi.string().allow(null),
    voucher_no: Joi.string().required(),
    remark: Joi.string().optional().allow(null),
    createdAt: Joi.date().optional(),
    amount: Joi.number().required(),
    from_supplier_id: Joi.number().integer().optional().allow(null),
    from_party_id: Joi.number().integer().optional().allow(null),
    to_supplier_id: Joi.number().integer().optional().allow(null),
    to_party_id: Joi.number().integer().optional().allow(null),
  });

  const { error, value } = journalPaymentVoucherValidationSchema.validate(req.body);
  if (error) {
    throw new ApiError(400, error.message);
  }

  const journalVoucher = await models.journal_payment_voucher.create({ ...value, company_id, created_by: user_id }, {
    transaction: t
  })

  await t.commit()
  res.locals.message = "journal voucher created successfully"
  res.status(200).json(new ApiResponse(200, journalVoucher, "journal voucher created successfully"))
})

const journalVoucherById = catchAsync(async (req, res) => {
  const id = req.params.id
  const company_id = req.query.company_id
  const condition = {
    company_id,
    id
  }
  const journalVoucher = await models.journal_payment_voucher.findOne({
    where: condition
  })
  res.status(200).json(new ApiResponse(200, journalVoucher, "journal voucher created successfully"))
})

const deleteJournalVoucher = catchAsync(async (req, res) => {
  const id = req.params.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: 'journal-voucher',
    opration: "delete",
    user_id: req.user.id,
    company_id
  })

  if (!permission) {
    throw new ApiError(403, "You don't have permission to delete journal voucher")
  }

  const condition = {
    company_id,
    id
  }
  const journalVoucher = await models.journal_payment_voucher.destroy({
    where: condition
  })

  res.locals.message = "journal voucher deleted successfully"
  res.status(200).json(new ApiResponse(200, journalVoucher, "journal voucher created successfully"))
})

const journalVoucherList = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  let { page, pageSize, from, to, search, sortOn, sortOrder, particular_type } = req.query
  let condition = {
    company_id
  }
  if (from && to) {
    condition.createdAt = createDateRange(from, to)
  }

  if (particular_type){
    condition.from_particular = particular_type
  }

  sortOn = sortOn || "id"
  sortOrder = sortOrder || "desc"
  const journalVoucherRow = await models.journal_payment_voucher.findAll({ where : {...condition}, order: [[sortOn, sortOrder]] })
  const count = await models.journal_payment_voucher.count(condition)

  const acc = journalVoucherRow.reduce((acc, item) => {
    acc.total_amounts += Number(item.amount)
    return acc;
  }, {
    total_amounts: 0
  });

  let journalVoucher = journalVoucherRow.slice(page * pageSize, page * pageSize + pageSize)
  res.status(200).json(new ApiResponse(200, { rows: journalVoucher, count, ...acc }, "journal voucher created successfully"))
})


const getPassbookParticularTypeList = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  let { page, pageSize, from, to, search, sortOn, sortOrder } = req.query
  let condition = {
    company_id
  }

  const static_particular = await models.passbook_particular_type.findAll({
    where: {
      company_id: null,
      is_main: true
    }
  })

  const rows = await models.passbook_particular_type.findAll({ where: { ...condition } })

  const supplier = await models.supplier.findAll({
    include: {
      model: models.users,
      where: {
        company_id
      }
    }
  })
  const parties = await models.parties.findAll({
    include: {
      model: models.users,
      where: {
        company_id
      }
    }
  })

  res.status(200).json(new ApiResponse(200, { rows, supplier, parties, static_particular }, "journal voucher created successfully"))
})

const createPassbookParticularType = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  const t = await models.sequelize.transaction();

  const passbookParticularTypeSchema = Joi.object({
    particular_name: Joi.string().required(),
    label: Joi.string().optional().allow(null),
    head: Joi.string().optional().allow(null),
    is_cost_per_meter: Joi.boolean().optional().default(false),
    is_main: Joi.boolean().optional().allow(null),
  });

  const arraySchema = Joi.array().items(passbookParticularTypeSchema);

  const { error, value } = passbookParticularTypeSchema.validate(req.body);
  if (error) {
    throw new ApiError(400, error.message);
  }

  let particular_name = await models.passbook_particular_type.findOne({ where: { ...value, company_id } })
  if (!particular_name) {
    particular_name = await models.passbook_particular_type.create({
      ...value,
      company_id,
      created_by: user_id
    }, {
      transaction: t
    })
  }

  await t.commit();
  res.status(200).json(new ApiResponse(200, null, "passbook statement created successfully"))
})

const updatepassbookParticularType = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const t = await models.sequelize.transaction();
  const particular_names = req.body.particular_names

  const passbookParticularTypeSchema = Joi.object({
    particular_name: Joi.string().required(),
    head: Joi.string().optional().allow(null),
    is_cost_per_meter: Joi.boolean().optional().default(false),
  });

  const arratParticularPath = Joi.array().items(passbookParticularTypeSchema);

  const { value, error } = arratParticularPath.validate(req.body)

  if (error) {
    throw new ApiError(401, error)
  }

  await models.passbook_particular_type.destroy({
    where: {
      company_id
    }
  }, {
    force: true, // Ensures the record is permanently deleted
    transaction: t
  });

  await models.passbook_particular_type.bulkCreate(value.map(n => ({ ...n, company_id, created_by: user_id })), {
    transaction: t
  })

  await t.commit();
  res.status(200).json(new ApiResponse(200, passbookStatement, "passbook statement created successfully"))
})

const createContractStatement = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: 'contract-statement',
    opration: "create",
    user_id,
    company_id
  })
  if (!permission) {
    throw new ApiError(403, "You don't have permission to create contract statement")
  }

  const paymentContractSchema = Joi.object({
    company_id: Joi.number().integer().positive().required(),
    bank_id: Joi.number().integer().positive().required(),
    bank_balance: Joi.number().precision(2).required(),
    from_remark: Joi.string().required(),
    is_transfer_to_company: Joi.boolean().required(),
    to_company_id: Joi.number().integer().positive().required(),
    to_bank_id: Joi.number().integer().positive().required(),
    to_bank_balance: Joi.number().precision(2).required(),
    sent_amount: Joi.number().precision(2).required(),
    to_remark: Joi.string().required(),
    company_partner_id: Joi.number().integer().positive().optional()
  });

  const { error, value } = paymentContractSchema.validate(req.body);
  if (error) {
    throw new ApiError(400, error.message);
  }

  const company_exist = await models.companies.findOne({ where: { id: value.company_id } })
  if (!company_exist) {
    throw new ApiError(400, "Company not found")
  }

  let fromBankDetail;
  if (value.bank_id) {
    fromBankDetail = await models.company_bank_details.findOne({ where: { id: value.bank_id, company_id: value.company_id } })
    if (!fromBankDetail) {
      throw new ApiError(400, "Bank not found")
    }
  }

  if (value.is_transfer_to_company && !value.to_company_id) {
    throw new ApiError(400, "Please provide to company id")
  }

  if (value.is_transfer_to_company && !value.to_bank_id) {
    throw new ApiError(400, "Please provide to bank id")
  }

  let toCompanyDetail;
  if (value.is_transfer_to_company && value.to_company_id) {
    toCompanyDetail = await models.companies.findOne({ where: { id: value.to_company_id } })

    if (!toCompanyDetail) {
      throw new ApiError(400, "Company not found")
    }
  }

  let toBankDetail;
  if (value.to_bank_id) {
    toBankDetail = await models.company_bank_details.findOne({ where: { id: value.to_bank_id, company_id: value.to_company_id } })

    if (!toBankDetail) {
      throw new ApiError(400, "Bank not found")
    }
  }

  let companyPartner;
  if (value.company_partner_id) {
    companyPartner = await models.company_partners.findOne({ where: { id: value.company_partner_id } })

    if (!companyPartner) {
      throw new ApiError(400, "Partner not found")
    }
  }

  const voucherNo = await getPaymentStatementVoucherNo(company_id)
  const passbookAudit = await models.passbook_audit.create({
    company_id,
    created_by: user_id,
    is_withdraw: true,
    company_bank_id: value.bank_id,
    particular_type: "Payment Contract",
    cheque_date: new Date(),
    voucher_no: voucherNo,
    voucher_date: new Date(),
    amount: value.sent_amount,
    remarks: value.from_remark,
    is_one_way: true,
    is_verified: true,
    passbook_entry: true,
    balance: fromBankDetail.balance
  })

  const contract = await models.payment_contract.create({
    ...value, created_by: user_id, passbook_audit_id: passbookAudit.id
  })

  await models.company_bank_details.update({
    balance: models.sequelize.literal(`balance - ${value.sent_amount}`)
  }, {
    where: {
      id: value.bank_id
    }
  })

  if (value.is_transfer_to_company && value.to_bank_id) {
    await models.company_bank_details.update({
      balance: models.sequelize.literal(`balance + ${value.sent_amount}`)
    }, {
      where: {
        id: value.to_bank_id
      }
    })
  }


  res.status(200).json(new ApiResponse(200, value, "Payment contract created successfully"))
})

const getLastPaymentVoucherNo = catchAsync(async (req, res) => {
  const company_id = req.query.company_id
  const is_credited = +req.query.is_credited
  const result = await getPaymentStatementVoucherNo(company_id, is_credited)
  res.status(200).json(new ApiResponse(200, result, "Last voucher no"))
})

const EMICalculator = catchAsync(async (req, res) => {
  const { company_id } = req.query
  const is_store = req.query.is_store

  const { pendingEMIs, loanAmount, emiRate, dueDate, totalEMIs } = req.query
  const schema = Joi.object().keys({
    pendingEMIs: Joi.number().integer().positive().required(),
    loanAmount: Joi.number().positive().required(),
    emiRate: Joi.number().positive().required(),
    dueDate: Joi.string().required(),
    account_number: Joi.number().integer().positive().required(),
    totalEMIs: Joi.number().integer().positive().required(),
  }).unknown(true);

  const { value, error } = schema.validate(req.query);
  if (error) {
    throw new ApiError(400, error.details);
  }
  const emis = calculateEMISchedule(pendingEMIs, loanAmount, emiRate, dueDate, totalEMIs)

  if (is_store) {

    const emiValue = await models.emi_calculator.findOne({
      where: {
        company_id,
        account_number: value.account_number
      }
    })

    if (emiValue) {
      await models.emi_calculator.update({
        ...value
      }, {
        where: {
          id: emiValue.id
        }
      })
    } else {
      await models.emi_calculator.create({
        ...value, company_id
      })
    }
  }

  res.status(200).json(new ApiResponse(200, emis, "EMI calculator"))
})

const emiAccountList = catchAsync(async (req, res) => {
  const company_id = req.query.company_id
  const result = await models.emi_calculator.findAll({
    where: {
      company_id
    }
  })
  res.status(200).json(new ApiResponse(200, result, "EMI account list"))
})

const deleteEMIAccount = catchAsync(async (req, res) => {
  const id = req.params.id
  const result = await models.emi_calculator.destroy({
    where: {
      id
    }
  })
  res.status(200).json(new ApiResponse(200, result, "EMI account deleted"))
})

const getPendingBillListOfCompany = catchAsync(async (req, res) => {
  const company_id = req.query.company_id
  const supplier_id = req.query.supplier_id
  const user_id = req.user.id

  if (!supplier_id) {
    throw new ApiError(400, "Please provide supplier id")
  }

  let query = `SELECT jtb.id AS bill_id, 
       jtb.invoice_no AS bill_no, 
       jtb.amount, 
       jtb.after_TDS_amount as net_amount, 
       jtb.bill_date, 
       jtb.due_date, 
       jtb.TDS_value AS tds,
       bp.part_payment AS part_payment,
       bp.tds AS bp_tds,
       bp.less_percentage AS less_percentage,
       bp.plus_percentage AS plus_percentage, 
       'purchase_taka_bills' AS model,
       jtb.paid_amount 
FROM purchase_taka_bills jtb
JOIN purchase_taka_challan jtc ON jtc.id = jtb.taka_challan_id 
LEFT JOIN bill_payments bp ON jtb.id = bp.bill_id
  AND bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = jtb.id AND deletedAt IS NULL
      AND model = 'purchase_taka_bills'
  )
WHERE jtc.supplier_id = ${supplier_id} 
AND jtb.deletedAt IS NULL
AND jtc.deletedAt IS NULL 
AND jtb.is_paid = 0 AND jtc.company_id=${company_id}

UNION ALL

SELECT jtb.id AS bill_id, 
       jtb.credit_note_number AS bill_no, 
       jtb.amount, 
       jtb.net_amount, 
       jtb.createdAt AS bill_date, 
       0 AS due_date, 
       jtb.tds AS tds,
       bp.part_payment AS part_payment,
       bp.tds AS bp_tds,
       bp.less_percentage AS less_percentage,
       bp.plus_percentage AS plus_percentage, 
       'credit_notes' AS model,
       jtb.paid_amount 
FROM credit_notes jtb
LEFT JOIN credit_note_details cnd ON jtb.id=cnd.credit_note_id
LEFT JOIN bill_payments bp ON jtb.id = bp.bill_id
  AND bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = jtb.id AND deletedAt IS NULL
      AND model = 'credit_notes'
  )
WHERE jtb.supplier_id = ${supplier_id} 
AND jtb.deletedAt IS NULL
AND jtb.is_paid = 0 AND jtb.company_id=${company_id} 
  AND (jtb.credit_note_type='late' OR (
    jtb.credit_note_type='other' 
    AND cnd.model in (
      'purchase_taka_bills', 
      'yarn_bills', 
      'receive_size_beam_bill',
      'job_rework_bill', 
      'job_taka_bills', 
      'general_purchase_entries'
    )
  ))


UNION ALL

SELECT 
  jpe.id AS bill_id,
       jpe.invoice_no AS bill_number,
       jpe.after_tds_amount AS amount,
       jpe.grand_total AS net_amount,
       jpe.createdAt AS bill_date,
       jpe.due_date AS due_date,
       jpe.tds_percentable AS tds,
       bp.part_payment AS part_payment,
       bp.tds AS bp_tds,
       bp.less_percentage AS less_percentage,
       bp.plus_percentage AS plus_percentage,
       'general_purchase_entries' AS model,
       jpe.is_paid
FROM general_purchase_entries jpe
LEFT JOIN bill_payments bp ON jpe.id=bp.bill_id AND 
bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = jpe.id AND deletedAt IS NULL
      AND model = 'general_purchase_entries'
  )
WHERE jpe.supplier_id=${supplier_id} AND jpe.company_id=${company_id}
AND jpe.deletedAt IS NULL
AND jpe.is_paid=0

UNION ALL

SELECT jtb.id AS bill_id, 
       jtb.invoice_no AS bill_no, 
       jtb.amount, 
       jtb.after_TDS_amount AS net_amount, 
       jtb.bill_date, 
       jtb.due_date, 
       jtb.TDS_value AS tds,
       bp.part_payment AS part_payment,
       bp.tds AS bp_tds,
       bp.less_percentage AS less_percentage,
       bp.plus_percentage AS plus_percentage, 
       'job_taka_bills' AS model,
       jtb.paid_amount 
FROM job_taka_bills jtb
JOIN job_taka_challan jtc ON jtc.id = jtb.taka_challan_id 
LEFT JOIN bill_payments bp ON jtb.id = bp.bill_id
  AND bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = jtb.id AND deletedAt IS NULL
      AND model = 'job_taka_bills'
  )
WHERE jtc.supplier_id = ${supplier_id} 
AND jtb.deletedAt IS NULL
AND jtc.deletedAt IS NULL
AND jtb.is_paid = 0 AND jtc.company_id=${company_id}

UNION ALL

SELECT yb.id AS bill_id, 
       yb.invoice_no AS bill_number, 
       SUM(ybd.quantity_amount) AS amount, 
       yb.after_TDS_amount AS net_amount, 
       yb.bill_date, 
       yb.due_date, 
       yb.TDS_amount AS tds, 
       bp.part_payment AS part_payment,
       bp.tds AS bp_tds,
       bp.less_percentage AS less_percentage,
       bp.plus_percentage AS plus_percentage,
       'yarn_bills' AS model,
       yb.paid_amount
FROM yarn_bills yb
JOIN yarn_bill_detail ybd ON yb.id = ybd.bill_id
LEFT JOIN bill_payments bp ON yb.id = bp.bill_id
  AND bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = yb.id AND deletedAt IS NULL
      AND model = 'yarn_bills'
  )
WHERE yb.supplier_company_id = ${supplier_id} 
AND yb.deletedAt IS NULL
AND ybd.deletedAt IS NULL
AND yb.is_paid = false AND yb.company_id=${company_id}
GROUP BY yb.id, yb.invoice_no, yb.net_amount, yb.bill_date, yb.due_date, yb.TDS_amount, bp.part_payment, bp.tds, bp.less_percentage, bp.plus_percentage

UNION ALL

SELECT rsb.id AS bill_id, 
       rsb.bill_number AS bill_number, 
       rsb.amount AS amount, 
       rsb.net_amount AS net_amount, 
       rsb.bill_date AS bill_date, 
       rsb.due_date AS due_date, 
       0 AS tds, 
       bp.part_payment AS part_payment,
       bp.tds AS bp_tds,
       bp.less_percentage AS less_percentage,
       bp.plus_percentage AS plus_percentage,
       'receive_size_beam_bill' AS model,
       rsb.paid_amount
FROM receive_size_beam_bill rsb
LEFT JOIN bill_payments bp ON rsb.id = bp.bill_id
  AND bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = rsb.id AND deletedAt IS NULL
      AND model = 'receive_size_beam_bill'
  )
WHERE rsb.supplier_id = ${supplier_id} 
AND rsb.deletedAt IS NULL
AND rsb.status = 'unpaid'
AND rsb.company_id=${company_id}

UNION ALL

SELECT 
  jrb.id AS bill_id,
       jrb.invoice_no AS bill_number,
       jrb.amount AS amount,
       jrb.net_amount AS net_amount,
       jrb.bill_date AS bill_date,
       jrb.due_date AS due_date,
       0 AS tds,
       bp.part_payment AS part_payment,
       bp.tds AS bp_tds,
       bp.less_percentage AS less_percentage,
       bp.plus_percentage AS plus_percentage,
       'job_rework_bill' AS model,
       jrb.paid_amount
FROM job_rework_bill jrb
JOIN job_rework_challan jrc ON jrb.job_rework_challan_id=jrc.id
LEFT JOIN bill_payments bp ON jrb.id=bp.bill_id AND 
bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = jrb.id AND deletedAt IS NULL
      AND model = 'job_rework_bill'
  )
WHERE jrc.supplier_id=${supplier_id}
AND jrc.deletedAt IS NULL
AND jrb.deletedAt IS NULL
AND jrb.is_paid=0
AND jrb.company_id=${company_id};`

  const result = await models.sequelize.query(query, {
    type: models.sequelize.QueryTypes.SELECT,
    raw: true
  })


  let data = []
  for (let bill of result) {
    const debit_note = await models.debit_notes.findAll({
      where: {
        company_id
      },
      include: [{
        model: models.debit_note_details,
        where:
        {
          model: bill.model,
          bill_id: bill.bill_id
        }, 
      }]
    })

    const debit_note_return = await models.debit_notes.findAll({
      where: {
        company_id, 
        bill_id: bill.bill_id,
        model: bill.model
      },
      include: [{
        model: models.debit_note_details,
      }]
    })

    const totalDebitNoteAmount = debit_note.reduce((total, note) => {
      return total + Number(note.net_amount);
    }, 0);

    const totalDebitNoteReturnAmount = debit_note_return.reduce((total, note) => {
      return total + Number(note.net_amount);
    }, 0);

    const debitNoteAmount = +totalDebitNoteAmount + +totalDebitNoteReturnAmount ; 

    data.push({ ...bill, 
      debit_note_amount: debitNoteAmount, 
      debit_note_number: [...debit_note.map(note => note.debit_note_number), ...debit_note_return.map(note => note.debit_note_number)], 
      debit_notes: [...debit_note, ...debit_note_return] })
  }

  res.status(200).json(new ApiResponse(200, data, "Pending bill list"))
})


const createAccountBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "account-bill",
    opration: "create",
    user_id,
    company_id,
  });
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }
  const billPaymentTransaction = await models.sequelize.transaction();
  const BillPaymentDetailSchema = Joi.object().keys({
    supplier_id: Joi.number().integer().optional().allow(null),
    bank_id: Joi.number().integer().required(),
    cheque_no: Joi.string().allow(null, ""),
    cheque_date: Joi.date().allow(null),
    total_amount: Joi.number().precision(2).required(),
    voucher_no: Joi.string().allow(null, ""),
    remark: Joi.string().allow(null, ""),
    createdAt: Joi.string(),
    is_passbook_entry: Joi.boolean().required(),
    party_id: Joi.number().integer().allow(null),
    party_bank: Joi.string().allow(null),
    is_full_payment: Joi.boolean().allow(null),
    tds: Joi.number().allow(null),
    round_off_amount: Joi.number().allow(null),
    is_credited: Joi.boolean().required(),
    tds_net_amount: Joi.number().precision(2).allow(null),
    party_id: Joi.number().integer().optional().allow(null),
    bill_details: Joi.array().items(
      Joi.object().keys({
        bill_id: Joi.number().integer().required(),
        bill_no: Joi.string().required(),
        model: Joi.string().required(),
        amount: Joi.number().precision(2).required(),
        net_amount: Joi.number().precision(2).required(),
        paid_amount: Joi.number().precision(2).required(),
        bill_date: Joi.date().required(),
        due_date: Joi.string().required().allow(null),
        part_payment: Joi.number().precision(2).allow(null),
        tds: Joi.number().precision(2).allow(null),
        less_percentage: Joi.number().precision(2).allow(null),
        plus_percentage: Joi.number().precision(2).allow(null),
        is_paid: Joi.boolean().optional().allow(null)
      }).unknown(true)
    ),
  });

  const { value, error } = BillPaymentDetailSchema.validate(req.body);
  if (error) {
    throw new ApiError(401, error);
  }

  const bankDetail = await models.company_bank_details.findOne({
    where: { id: value.bank_id, company_id },
  });

  if (!bankDetail) {
    throw new ApiError(404, "Bank details not found");
  }

  // todo : create entry in bill payment detail table
  const billPaymentDetail = await models.bill_payment_detail.create({
    ...value,
    created_by: user_id,
    company_id,
  }, { transaction: billPaymentTransaction });

  // todo loop over bill detail and create entry in bill payments
  const detailsRes = [];

  for (let detail of value.bill_details) {

    // get particular bill information using bill id and bill model 
    // part_payment ==== > remainig payment amount information 
    const validatedBill = await models[detail.model].findOne({
      where: { id: detail.bill_id, company_id },
    });

    if (!validatedBill) {
      throw new ApiError(404, "Bill not found");
    }

    // Make entry in bill payments 
    const result = await models.bill_payments.create({
      bill_payment_detail_id: billPaymentDetail.id,
      ...detail,
      party_id: value.party_id,
      supplier_id: value.supplier_id,
      company_id,
      created_by: user_id
    }, { transaction: billPaymentTransaction });

    detailsRes.push(result);

    if (!detail.is_paid) {
      detail.is_paid = Number(detail.part_payment) === 0
    }

    // Handle is paid and is_parital payment related flow 
    if (+detail.part_payment !== 0){
      detail.is_paid = false; 
      detail.is_partial_payment = true; 
    } else {
      detail.is_paid = true;  
      detail.is_partial_payment = false ; 
    }

    await models[detail.model].update({ 
      is_paid: detail.is_paid, 
      is_partial_payment: detail.is_partial_payment ,
       paid_amount: parseFloat(validatedBill.paid_amount || 0) + parseFloat(detail.paid_amount) }, {
      where: { id: detail.bill_id, company_id },
    }, { transaction: billPaymentTransaction });
  }

  await billPaymentTransaction.commit();

  // if want passbook entry then create entry in passbook statement
  const parts = value.voucher_no.split('-');
  const numberPart = parseInt(parts[1], 10); // Extract and convert the number part
  const nextNumber = numberPart + 1;

  let voucher_no = `V-${nextNumber}`;
  if (value.is_passbook_entry) {
    const passbookAudit = await models.passbook_audit.create({
      company_id,
      created_by: user_id,
      is_withdraw: !value.is_credited ? true : false,
      company_bank_id: value.bank_id,
      particular_type: `BILL PAYMENT`,
      cheque_no: value.cheque_no,
      cheque_date: value.cheque_date,
      voucher_no,
      voucher_date: new Date(),
      amount: value.total_amount,
      is_one_way: false,
      is_verified: true,
      passbook_entry: true,
      supplier_id: value.supplier_id,
      party_id: value.party_id,
      remark: `Bill payment of : ${value.bill_details.map(bill => bill.bill_no).join(", ")}`,
      balance: bankDetail.balance,
      is_bill_created: true
    });

    await models.bill_payment_detail.update({
      passbook_id: passbookAudit.id
    }, {
      where: {
        id: billPaymentDetail.id
      }
    })
  } else {
    let lastCashbookEntry = await models.cashbook_audit.findOne({
      where: {
        company_id,
      },
      order: [["createdAt", "DESC"]],
    });

    if (!lastCashbookEntry) {
      lastCashbookEntry = {};
      lastCashbookEntry.balance = 0;
    }
    const cashbook_audit = await models.cashbook_audit.create({
      is_cost_per_meter: false,
      particular_type: "BILL PAYMENT",
      is_withdraw: !value.is_credited ? true : false,
      voucher_no,
      voucher_date: value.createdAt,
      amount: value.total_amount,
      remarks: value.remark,
      is_one_way: false,
      cashbook_entry: true,
      company_id,
      supplier_id: value.supplier_id,
      party_id: value.party_id,
      remark: `Bill payment of : ${value.bill_details.map(bill => bill.bill_no).join(", ")}`,
      created_by: user_id,
      balance: value.is_credited ? lastCashbookEntry.balance + value.total_amount : lastCashbookEntry.balance - value.total_amount,
      is_bill_created: true
    });

    await models.bill_payment_detail.update({
      cashbook_id: cashbook_audit.id
    }, {
      where: {
        id: billPaymentDetail.id
      }
    })
  }

  await models.company_bank_details.update(
    { balance: bankDetail.balance - value.total_amount },
    { where: { id: value.bank_id, company_id } }
  )
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { billPaymentDetail, detailsRes },
        "Bill created successfully"
      )
    );
});

const getAccountBillById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const billPaymentDetail = await models.bill_payment_detail.findOne({
    where: { id, company_id },
    include: [
      {
        model: models.bill_payments,
      },
      {
        model: models.company_bank_details,
      },
      {
        model: models.supplier,
        include: [
          {
            model: models.users,
          },
        ],
      },
    ],
  });

  if (!billPaymentDetail) {
    throw new ApiError(404, "Bill not found");
  }

  res
    .status(200)
    .json(
      new ApiResponse(200, { billPaymentDetail }, "Bill fetched successfully")
    );
});

const listAccountBillStatements = catchAsync(async (req, res) => {
  const {
    company_id,
    page,
    pageSize,
    sortOn = "id",
    sortOrder = "DESC",
    bank_id,
    supplier_name,
    cheque_date,
    voucher_date,
  } = req.query;

  let condition = {
    company_id,
    is_credited: false
  };

  if (bank_id) {
    condition.bank_id = bank_id;
  }

  if (supplier_name) {
    supplierCondition.supplier_name = supplier_name;
  }

  if (cheque_date) {
    condition.cheque_date = createDateRange(cheque_date, cheque_date);
  }

  if (voucher_date) {
    condition.createdAt = createDateRange(voucher_date, voucher_date);
  }

  const billPaymentDetails = await models.bill_payment_detail.findAndCountAll(
    pagination(
      {
        where: condition,
        order: [[sortOn, sortOrder]],
        include: [
          {
            model: models.bill_payments,
          },
          // {
          //   model: models.gray_orders,
          // },
          {
            model: models.company_bank_details,
          },
          {
            model: models.supplier,
            include: [
              {
                model: models.users,
              },
            ],
          },
        ],
      },
      { page, pageSize }
    )
  );

  const total_amount = await models.bill_payment_detail.findOne({
    where: condition,
    attributes: [
      [models.sequelize.fn("sum", models.sequelize.col("total_amount")), "total_amount"],
    ],
  });

  res.status(200).json(
    new ApiResponse(
      200,
      {
        billPaymentDetails,
        total_amount,
      },
      "Bills fetched successfully"
    )
  );
});

const listAccountBillPayments = catchAsync(async (req, res) => {
  const company_id = req.query.company_id
  const user_id = req.user.id
  const bill_id = req.params.id
  const model = req.query.model

  if (!model || !bill_id) {
    throw new ApiError(404, "Model or bill id is not found")
  }

  const billPaymentDetails = await models.bill_payments.findAndCountAll(
    {
      where: {
        bill_id,
        model
      },
      include: [
        {
          model: models.bill_payment_detail,
          include: [{
            model: models.company_bank_details
          }]
        }
      ],
    }
  );

  res.status(200).json(
    new ApiResponse(
      200,
      {
        billPaymentDetails
      },
      "Bills fetched successfully"
    )
  );
})

const updateCurrentOpening = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { current_opening } = req.body;

  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "current-opening",
    opration: "create",
    user_id,
    company_id
  });
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const currentOpeningUpdateSchema = Joi.object().keys({
    is_opening: Joi.boolean().optional(),
    particular_type: Joi.string().optional(),
    is_withdraw: Joi.boolean().optional(),
    company_bank_id: Joi.number().integer().optional(),
    amount: Joi.number().precision(2).optional(),
    remark: Joi.string().optional(),
    createdAt: Joi.date().optional(),
  });

  const { value, error } = currentOpeningUpdateSchema.validate(req.body);
  if (error) {
    throw new ApiError(401, error)
  }

  const currentOpening = await models.current_opening_updates.create({
    ...value, company_id, created_by: user_id
  });


  res.status(200).json(
    new ApiResponse(
      200,
      { currentOpening },
      "Current opening updated successfully"
    )
  );
})

const  createCreditNote = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "credit_note",
    opration: "create",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to create credit note");
  }

  const debitNoteDetailsSchema = Joi.array().items(
    Joi.object({
      bill_id: Joi.number().integer().positive().optional().allow(null),
      bill_no: Joi.string().optional().allow(null),
      model: Joi.string().optional().allow(null),
      rate: Joi.number().precision(2).optional().allow(null),
      per: Joi.number().precision(2).optional().allow(null),
      invoice_no: Joi.string().optional().allow(null),
      particular_name: Joi.string().optional().allow(null),
      quantity: Joi.number().precision(2).optional().allow(null),
      amount: Joi.number().precision(2).optional().allow(null),
      quality_id: Joi.number().integer().optional().allow(null),
      yarn_company_id: Joi.number().integer().optional().allow(null),
    })
  );

  const creditNotesValidationSchema = Joi.object({
    credit_note_type: Joi.string().optional().valid('claim', 'discount', 'other', 'late'),
    credit_note_number: Joi.string().required(),
    sale_challan_id: Joi.number().integer().optional().allow(null),
    quality_id: Joi.number().integer().optional().allow(null),
    gray_order_id: Joi.number().integer().optional().allow(null),
    party_id: Joi.number().integer().optional().allow(null),
    sale_return_id: Joi.number().integer().optional().allow(null),
    supplier_id: Joi.number().integer().optional().allow(null),
    hsn_no: Joi.string().optional(),
    total_taka: Joi.number().precision(2).optional(),
    total_meter: Joi.number().precision(2).optional(),
    quantity: Joi.number().precision(2).optional(),
    amount: Joi.number().precision(2).optional(),
    discount_value: Joi.number().precision(2).optional(),
    extra_tex_name: Joi.string().optional().allow(null),
    discount_amount: Joi.number().precision(2).optional(),
    SGST_value: Joi.number().precision(2).optional(),
    SGST_amount: Joi.number().precision(2).optional(),
    CGST_value: Joi.number().precision(2).optional(),
    CGST_amount: Joi.number().precision(2).optional(),
    IGST_value: Joi.number().precision(2).optional(),
    IGST_amount: Joi.number().precision(2).optional(),
    round_off_amount: Joi.number().precision(2).optional(),
    net_amount: Joi.number().precision(2).optional(),
    net_rate: Joi.number().precision(2).optional(),
    rate: Joi.number().precision(2).optional(),
    tcs_value: Joi.number().precision(2).optional(),
    tcs_amount: Joi.number().precision(2).optional(),
    invoice_no: Joi.string().optional(),
    particular_name: Joi.string().optional(),
    extra_tex_value: Joi.number().precision(2).optional(),
    extra_tex_amount: Joi.number().precision(2).optional(),
    createdAt: Joi.date().optional(),
    tds: Joi.number().precision(2).optional().allow(null),
    tds_amount: Joi.number().precision(2).optional().allow(null),
    yarn_company_id: Joi.number().integer().optional().allow(null),
    credit_note_details: debitNoteDetailsSchema
  });


  const { value, error } = creditNotesValidationSchema.validate(req.body);  

  if (error) {
    throw new ApiError(400, error.message);
  }

  if (value.sale_challan_id) {
    const saleChallan = await models.sale_challans.findOne({
      where: {
        id: value.sale_challan_id
      }
    })
    if (!saleChallan) {
      throw new ApiError(400, "Sale challan not found")
    }
  }

  if (value.quality_id) {
    const quality = await models.inhouse_quality.findOne({
      where: {
        id: value.quality_id,
        company_id
      }
    })
    if (!quality) {
      throw new ApiError(400, "Quality not found")
    }
  }

  if (value.gray_order_id) {
    const grayOrder = await models.gray_orders.findOne({
      where: {
        id: value.gray_order_id,
        company_id
      }
    })
    if (!grayOrder) {
      throw new ApiError(400, "Gray order not found")
    }
  }

  if (value.party_id) {
    console.log(value.party_id)
    const party = await models.parties.findOne({
      where: {
        user_id: value.party_id,
      }
    })
    if (!party) {
      throw new ApiError(400, "Party not found")
    }
  }


  if (value.sale_return_id) {
    const saleReturn = await models.sale_challan_return.findOne({
      where: {
        id: value.sale_return_id,
        company_id
      }
    })
    if (!saleReturn) {
      throw new ApiError(400, "Sale return not found")
    }
  }

  let amount = 0
  if (!value.amount && value.credit_note_details.length) {
    for (let credit_note_details of value.credit_note_details) {
      amount += credit_note_details.amount
    }
    value.amount = amount
  }

  const t = await models.sequelize.transaction();

  const creditNote = await models.credit_notes.create({
    ...value, company_id, created_by: user_id
  }, { transaction: t })


  for (let credit_note_details of value.credit_note_details) {
    // check model and add 2 keys same as bill id for direct association

    if (credit_note_details.model == 'job_work_bill') {
      credit_note_details.job_work_bill_id = credit_note_details.bill_id
    }

    if (credit_note_details.model == 'job_gray_sale_bill') {
      credit_note_details.job_gray_sale_bill_id = credit_note_details.bill_id
    }

    await models.credit_note_details.create({
      ...credit_note_details,
      credit_note_id: creditNote.id
    }, { transaction: t });
  }

  await t.commit();
  return res.status(200).json(new ApiResponse(200, { creditNote }, "Credit note created successfully"));
});

const updateCreditNote = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "credit_note",
    opration: "update",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to update credit note");
  }

  const debitNoteDetailsSchema = Joi.array().items(
    Joi.object({
      id: Joi.number().integer().positive().required().allow(null),
      // bill_id: Joi.number().integer().positive().optional().allow(null),
      // bill_no: Joi.string().optional().allow(null),
      // model: Joi.string().optional().allow(null),
      rate: Joi.number().precision(2).optional().allow(null),
      per: Joi.number().precision(2).optional().allow(null),
      // invoice_no: Joi.string().optional().allow(null),
      particular_name: Joi.string().optional().allow(null),
      // quantity: Joi.number().precision(2).optional().allow(null),
      amount: Joi.number().precision(2).optional().allow(null),
    })
  );


  const creditNotesValidationSchema = Joi.object({
    id: Joi.number().integer().positive().required(),
    credit_note_type: Joi.string().optional(),
    credit_note_number: Joi.string().required(),
    // sale_challan_id: Joi.number().integer().optional().allow(null),
    // quality_id: Joi.number().integer().optional(),
    // gray_order_id: Joi.number().integer().optional().allow(null),
    // party_id: Joi.number().integer().optional().allow(null),
    // sale_return_id: Joi.number().integer().optional().allow(null),
    // supplier_id: Joi.number().integer().optional().allow(null),
    hsn_no: Joi.string().optional().allow(null),
    total_taka: Joi.number().precision(2).optional(),
    total_meter: Joi.number().precision(2).optional(),
    quantity: Joi.number().precision(2).optional(),
    amount: Joi.number().precision(2).optional(),
    discount_value: Joi.number().precision(2).optional(),
    extra_tex_name: Joi.string().optional().allow(null),
    discount_amount: Joi.number().precision(2).optional(),
    SGST_value: Joi.number().precision(2).optional(),
    SGST_amount: Joi.number().precision(2).optional(),
    CGST_value: Joi.number().precision(2).optional(),
    CGST_amount: Joi.number().precision(2).optional(),
    IGST_value: Joi.number().precision(2).optional(),
    IGST_amount: Joi.number().precision(2).optional(),
    round_off_amount: Joi.number().precision(2).optional(),
    net_amount: Joi.number().precision(2).optional(),
    net_rate: Joi.number().precision(2).optional(),
    rate: Joi.number().precision(2).optional(),
    tcs_value: Joi.number().precision(2).optional(),
    tcs_amount: Joi.number().precision(2).optional(),
    // invoice_no: Joi.string().optional(),
    particular_name: Joi.string().optional(),
    extra_tex_value: Joi.number().precision(2).optional(),
    extra_tex_amount: Joi.number().precision(2).optional(),
    createdAt: Joi.date().optional(),
    tds: Joi.number().precision(2).optional().allow(null),
    tds_amount: Joi.number().precision(2).optional().allow(null),
    credit_note_details: debitNoteDetailsSchema
  });


  const { value, error } = creditNotesValidationSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error.message);
  }

  let amount = 0
  if (!value.amount && value.credit_note_details.length) {
    for (let credit_note_details of value.credit_note_details) {
      amount += credit_note_details.amount
    }
    value.amount = amount
  }

  const t = await models.sequelize.transaction();

  const creditNote = await models.credit_notes.update({
    ...value
  }, {
    where: {
      id: value.id,
      company_id
    },
    transaction: t
  })



  for (let credit_note_details of value.credit_note_details) {
    const { id, ...details } = credit_note_details
    await models.credit_note_details.update({
      ...details
    }, {
      where: {
        id
      },
      transaction: t
    })
  }

  await t.commit();

  res.locals.message = "Credit note updated successfully";
  res.status(200).json(new ApiResponse(200, { creditNote }, "Credit note updated successfully"));
})

const getLastCreditNoteNumber = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const debitNoteNumber = await accountService.getLastCreditNoteNumber(company_id);

  res.status(200).json(new ApiResponse(200, { debitNoteNumber }, "Credit note number created successfully"));
})
const creditNoteById = catchAsync(async (req, res) => {
  const id = req.params.id;
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const creditNote = await models.credit_notes.findOne({
    where: {
      id, company_id
    },
    include: [
      {
        model: models.users,
      },
      {
        model: models.sale_challan_return,
        include: [{
          model: models.sale_challans,
          required: true,
          include: [
            {
              model: models.sale_challan_details,
            },
            {
              model: models.users,
              as: "vehicle",
              include: [{
                model: models.vehicles
              }]
            }
          ]
        }]
      },
      {
        model: models.inhouse_quality,
      },
      {
        model: models.gray_orders,
      },
      {
        model: models.supplier,
        include: [{
          model: models.users
        }, {
          model: models.users,
          as: "broker"
        }]
      },
      {
        model: models.parties,
        include: [
          {
            model: models.users
          }
        ]
      },
      {
        model: models.credit_note_details,
      },
      {
        model: models.yarn_sales,
        include: [{
          model: models.yarn_stock_company
        }]
      },
      {
        model: models.job_yarn_sale_return
      },
      {
        model: models.beam_sale,
        include: [{
          model: models.beam_sale_detail
        }]
      }
    ]
  });
  res.status(200).json(new ApiResponse(200, { creditNote }, "Credit note created successfully"));
});

const creditNoteList = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  let { page, pageSize, company_id, party_id, quality_id, fromDate, toDate, credit_note_type, supplier_id, search, id } = req.query

  let order = [['id', 'DESC']]
  let condition = {
    company_id
  }


  if (search) {
    condition[Op.or] = [
      {
        credit_note_number: {
          [Op.like]: `%${search}%`
        }
      }
    ];
  }


  if (credit_note_type) {

    if (credit_note_type === 'sale_return') {
      condition.credit_note_type = {
        [Op.or]: [
          'sale_return', 'yarn_sale_return',
          'beam_sale_return']
      }
    } else {
      condition.credit_note_type = credit_note_type

    }
  }

  if (supplier_id) {
    condition.supplier_id = supplier_id
  }

  if (party_id) {
    condition.party_id = party_id
  }

  if (quality_id) {
    condition.quality_id = quality_id
  }

  if (fromDate && toDate) {
    condition.createdAt = createDateRange(fromDate, toDate)
  }

  if (id) {
    condition.id = id
  }


  const creditNotes = await models.credit_notes.findAndCountAll(pagination({
    where: condition,
    include: [
      {
        model: models.users,
      },
      {
        model: models.sale_challan_return,
        include: [{
          model: models.sale_challans,
          required: true,
          include: [
            {
              model: models.sale_challan_details,
            },
            {
              model: models.users,
              as: "vehicle",
              include: [{
                model: models.vehicles
              }]
            }
          ]
        }]
      },
      {
        model: models.inhouse_quality,
      },
      {
        model: models.gray_orders,
      },
      {
        model: models.supplier,
        include: [{
          model: models.users
        }, {
          model: models.users,
          as: "broker"
        }]
      },
      {
        model: models.parties,
        include: [
          {
            model: models.users
          }
        ]
      },
      {
        model: models.credit_note_details,
        include: [{
          model: models.yarn_stock_company
        }]
      },
      {
        model: models.yarn_stock_company
      },
      {
        model: models.yarn_sales,
        include: [{
          model: models.yarn_stock_company
        }]
      },
      {
        model: models.job_yarn_sale_return
      },
      {
        model: models.beam_sale,
      }, {
        model: models.beam_sale_return,
        include: [{
          model: models.beam_sale,
          include: [{
            model: models.beam_sale_detail
          }]
        }]
      }
    ],
    distinct: true,
    order
  }, { page, pageSize }));

  const result = await models.credit_notes.findOne({
    where: condition,
    attributes: [
      [models.sequelize.fn('SUM', models.sequelize.col('amount')), 'total_amount'],
      [models.sequelize.fn('SUM', models.sequelize.col('total_meter')), 'total_meter'],
      [models.sequelize.fn('SUM', models.sequelize.col('net_amount')), 'total_net_amount'],
    ]
  })  
 
  let resultRow = [];
  for(let credit_note of creditNotes.rows){
    let newCreditNote = {...credit_note.dataValues}

    // Credit note information 
    let credit_note_data = {} ; 

    if (["beam_sale_return", "yarn_sale_return", "sale_return"]?.includes(credit_note.credit_note_type)){
      credit_note_data[credit_note.model] = credit_note.bill_id ; 
    } else{
      credit_note.credit_note_details.map((element) => {
        credit_note_data[element.model] = element.bill_id ; 
      })
    }

    let condition = Object.entries(credit_note_data).map(
      ([model, bill_id]) => `(model = '${model}' and bill_id = ${bill_id})`
    ).join(" OR ");

    // Check payments related information for payment initiate or not
    let bill_payment_check = undefined ; 
    
    if (credit_note.model == "credit_notes"){
      bill_payment_check = `select * from bill_payments bp where bp.company_id = ${company_id} and bp.bill_id = ${credit_note.id} and bp.model = 'credit_notes'`
    } else {
      bill_payment_check = `SELECT * FROM bill_payments WHERE company_id = ${company_id} AND (${condition})`;
      bill_payment_check = await models.sequelize.query(bill_payment_check, {
        type: models.sequelize.QueryTypes.SELECT,
        raw: true
      })
    }
    
    if (bill_payment_check?.length > 0){
      newCreditNote.isPaymentExist = true ; 
      newCreditNote.payment_made_date = bill_payment_check[0]?.createdAt ; 
    } else {
      newCreditNote.isPaymentExist = false ; 
    }

    
    resultRow.push(newCreditNote);
  }
  res.status(200).json(new ApiResponse(200, { creditNotes : { rows: resultRow, count: creditNotes.count}, ...result.dataValues }, "Credit note list created successfully"));
});

const deleteCreditNote = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const id = req.params.id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: 'credit-note',
    opration: "delete",
    user_id,
    company_id
  })

  if (!permission) {
    throw new ApiError(403, "You don't have permission to delete credit note")
  }

  if (!id) {
    throw new ApiError(400, "Id is required")
  }



  // handle some case and then delete credit note
  const creditNote = await models.credit_notes.findOne({
    where: {
      id: id,
      company_id
    }
  })


  if (!creditNote) {
    throw new ApiError(400, "Credit note not found")
  }


  const credit_note_details = await models.credit_note_details.findAll({
    where: {
      credit_note_id: id
    }
  })



  switch (creditNote.credit_note_type) {
    case CREDIT_NOTE_TYPE.SALE_RETURN:
      const sale_return_id = creditNote.sale_return_id

      const sale_challan_details = await models.sale_challan_details.update({
        is_return: false,
        sale_challan_return_id: null
      }, {
        where: {
          sale_challan_return_id: sale_return_id
        }
      })

      await models.sale_challan_return.destroy({
        where: {
          id: sale_return_id
        }
      })

      break;
    case CREDIT_NOTE_TYPE.YARN_SALE_RETURN:
      const yarn_sale_return_id = creditNote.yarn_sale_retrun_id
      const yarn_sale_id = creditNote.yarn_sale_challan_id

      await models.yarn_sales.update({
        is_return: true
      }, {
        where: {
          id: yarn_sale_id
        }
      })

      await models.job_yarn_sale_return.destroy({
        where: {
          id: yarn_sale_return_id
        }
      })
      break;
    case CREDIT_NOTE_TYPE.BEAM_SALE_RETURN:
      const beam_sale_id = creditNote.beam_sale_id
      const beam_sale_return_id = creditNote.beam_sale_return_id

      await models.beam_sale_detail.update({
        is_return: false
      }, {
        where: {
          beam_sale_return_id
        }
      })

      await models.beam_sale_return.destroy({
        where: {
          id: beam_sale_return_id
        }
      })
      break;
    default:
      break;
  }


  await models.credit_notes.destroy({
    where: {
      id,
      company_id
    }
  })

  await models.credit_note_details.destroy({
    where: {
      credit_note_id: id
    }
  })

  res.locals.messages = "Credit note deleted successfully"
  res.status(200).json(new ApiResponse(200, {}, "Credit note deleted successfully"));
})



const createDebitNote = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "debit_note",
    opration: "create",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to create yarn sale");
  }

  const debitNoteDetailsSchema = Joi.array().items(
    Joi.object({
      bill_id: Joi.number().integer().positive().optional().allow(null),
      model: Joi.string().optional().allow(null),
      rate: Joi.number().precision(2).optional().allow(null),
      per: Joi.number().precision(2).optional().allow(null),
      invoice_no: Joi.string().optional().allow(null),
      particular_name: Joi.string().optional().allow(null),
      quantity: Joi.number().precision(2).optional().allow(null),
      amount: Joi.number().precision(2).optional().allow(null),
      quality_id: Joi.number().integer().optional().allow(null),
      yarn_company_id: Joi.number().integer().optional().allow(null),
    })
  );

  const debitNoteSchema = Joi.object({
    supplier_id: Joi.number().integer().positive().optional().allow(null),
    model: Joi.string().optional().allow(null),
    debit_note_number: Joi.string().optional().allow(null),
    debit_note_type: Joi.string().optional().allow(null),
    sale_challan_id: Joi.number().integer().positive().optional().allow(null),
    quality_id: Joi.number().integer().positive().optional().allow(null),
    gray_order_id: Joi.number().integer().positive().optional().allow(null),
    party_id: Joi.number().integer().positive().optional().allow(null),
    return_id: Joi.number().integer().positive().optional().allow(null),
    total_taka: Joi.number().precision(2).optional().allow(null),
    total_meter: Joi.number().precision(2).optional().allow(null),
    discount_value: Joi.number().precision(2).optional().allow(null),
    discount_amount: Joi.number().precision(2).optional().allow(null),
    SGST_value: Joi.number().precision(2).optional().allow(null),
    SGST_amount: Joi.number().precision(2).optional().allow(null),
    CGST_value: Joi.number().precision(2).optional().allow(null),
    CGST_amount: Joi.number().precision(2).optional().allow(null),
    IGST_value: Joi.number().precision(2).optional().allow(null),
    IGST_amount: Joi.number().precision(2).optional().allow(null),
    round_off_amount: Joi.number().precision(2).optional().allow(null),
    net_amount: Joi.number().precision(2).optional().allow(null),
    net_rate: Joi.number().precision(2).optional().allow(null),
    tcs_value: Joi.number().precision(2).optional().allow(null),
    extra_tex_name: Joi.string().optional().allow(null),
    tcs_amount: Joi.number().precision(2).optional().allow(null),
    extra_tex_value: Joi.number().precision(2).optional().allow(null),
    extra_tex_amount: Joi.number().precision(2).optional().allow(null),
    createdAt: Joi.date().optional().allow(null),
    hsn_no: Joi.string().optional().allow(null),
    yarn_company_id: Joi.number().integer().optional().allow(null),
    debit_note_details: debitNoteDetailsSchema ,
    bill_id: Joi.number().optional().allow(null), 
    invoice_no: Joi.string().optional().allow(null)
  });


  const { error, value } = debitNoteSchema.validate(req.body);
  if (error) {
    throw new ApiError(400, error);
  }


  const existDebitNOteNumber = await models.debit_notes.findOne({
    where: {
      company_id,
      debit_note_number: value.debit_note_number
    }
  })
  if (existDebitNOteNumber) {
    throw new ApiError(400, "Debit note number already exist");
  }

  if(value.debit_note_type === DEBIT_NOTE_TYPE.DISCOUNT ){
    const debit_note_exist = await models.debit_note_details.findOne({
      where: {
        bill_id: bill.bill_id,
        model: bill.model
      }
    })


    if (debit_note_exist && value.debit_note_type === "discount_note") {
      throw new ApiError(400, "Discount note already exist for this bill");
    }
  }

  const t = await models.sequelize.transaction();
  const debitNote = await models.debit_notes.create({ ...value, created_by: user_id, company_id }, { transaction: t });
  const debitNoteDetails = req.body.debit_note_details

  if (value.debit_note_type === 'genral_purchase_retrurn') {
    await models.general_purchase_entries.update({
      is_return: true,
      total_return_amount: value.net_amount
    }, {
      where: {
        id: value.bill_id
      },
      transaction: t
    })
  }

  for (let debit_note_details of debitNoteDetails) {
    let bill = null
    if (debit_note_details.model) {
      bill = await models[debit_note_details.model].findOne({
        where: { id: debit_note_details.bill_id }
      })
      if (!bill) {
        throw new ApiError(400, "Bill not found");
      }
    }
    await models.debit_note_details.create({
      ...debit_note_details,
      debit_note_id: debitNote.id
    }, { transaction: t });
  }

  await t.commit();
  res.status(200).json(new ApiResponse(200, debitNote, "Debit note created successfully"));
});

const updateDebitNote = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "debit_note",
    opration: "create",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to create yarn sale");
  }

  const debitNoteDetailsSchema = Joi.array().items(
    Joi.object({
      id: Joi.number().integer().positive().required().allow(null),
      bill_id: Joi.number().integer().positive().optional().allow(null),
      model: Joi.string().optional().allow(null),
      rate: Joi.number().precision(2).optional().allow(null),
      per: Joi.number().precision(2).optional().allow(null),
      invoice_no: Joi.string().optional().allow(null),
      particular_name: Joi.string().optional().allow(null),
      quantity: Joi.number().precision(2).optional().allow(null),
      amount: Joi.number().precision(2).optional().allow(null),
    }).unknown(true)
  );

  const debitNoteSchema = Joi.object({
    id: Joi.number().integer().positive().required().allow(null),
    // supplier_id: Joi.number().integer().positive().optional().allow(null),
    model: Joi.string().optional().allow(null),
    debit_note_number: Joi.string().optional().allow(null),
    debit_note_type: Joi.string().optional().allow(null),
    // sale_challan_id: Joi.number().integer().positive().optional().allow(null),
    // quality_id: Joi.number().integer().positive().optional().allow(null),
    // gray_order_id: Joi.number().integer().positive().optional().allow(null),
    // party_id: Joi.number().integer().positive().optional().allow(null),
    // return_id: Joi.number().integer().positive().optional().allow(null),
    total_taka: Joi.number().precision(2).optional().allow(null),
    total_meter: Joi.number().precision(2).optional().allow(null),
    discount_value: Joi.number().precision(2).optional().allow(null),
    discount_amount: Joi.number().precision(2).optional().allow(null),
    SGST_value: Joi.number().precision(2).optional().allow(null),
    SGST_amount: Joi.number().precision(2).optional().allow(null),
    CGST_value: Joi.number().precision(2).optional().allow(null),
    CGST_amount: Joi.number().precision(2).optional().allow(null),
    IGST_value: Joi.number().precision(2).optional().allow(null),
    IGST_amount: Joi.number().precision(2).optional().allow(null),
    round_off_amount: Joi.number().precision(2).optional().allow(null),
    net_amount: Joi.number().precision(2).optional().allow(null),
    net_rate: Joi.number().precision(2).optional().allow(null),
    tcs_value: Joi.number().precision(2).optional().allow(null),
    extra_tex_name: Joi.string().optional().allow(null),
    tcs_amount: Joi.number().precision(2).optional().allow(null),
    extra_tex_value: Joi.number().precision(2).optional().allow(null),
    extra_tex_amount: Joi.number().precision(2).optional().allow(null),
    // createdAt: Joi.date().optional().allow(null),
    debit_note_details: debitNoteDetailsSchema // debit_note_details as an array of objects
  }).unknown(true);


  const { error, value } = debitNoteSchema.validate(req.body);
  if (error) {
    throw new ApiError(400, error);
  }


  const { id, ...details } = value
  await models.debit_notes.update({
    ...details
  }, {
    where: {
      id,
      company_id
    }
  })

  for (let debit_note_details of value.debit_note_details) {
    const { id, ...details } = debit_note_details
    await models.debit_note_details.update({
      ...details
    }, {
      where: {
        id
      }
    });
  }

  res.status(200).json(new ApiResponse(200, {}, "Debit note updated successfully"));
})

const getLastDebitNoteNumber = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const debitNoteNumber = await accountService.getLastDebitNoteNumber(company_id);

  res.status(200).json(new ApiResponse(200, { debitNoteNumber }, "Credit note number created successfully"));
})

const getChallanNoList = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const end = req.query.end
  let condition = getSQLCondition(end, 'createdAt')

  let query = `SELECT challan_no as challan_number, id AS challan_id, 'purchase_taka_challan' AS model FROM purchase_taka_challan WHERE company_id=${company_id} and bill_status="received" AND ${condition} AND is_return=0
  UNION ALL 
  SELECT challan_no as challan_number, id AS chllan_id, 'yarn_receive_challans' AS model FROM yarn_receive_challans WHERE company_id=${company_id} AND is_bill_created=1 AND ${condition} AND is_return=0`

  console.log(query, 'query')
  const result = await models.sequelize.query(query, {
    type: models.sequelize.QueryTypes.SELECT
  })

  const newResult = [];

  for (const row of result) {

    if (row.model === 'purchase_taka_challan') {
      const details = await models.purchase_challan_detail.findAll({
        where: {
          taka_challan_id: row.challan_id,
        },
      });

      // Check if any detail has `is_return = 0`
      const hasValidDetails = details.some(detail => !detail.is_returned);

      if (hasValidDetails) {
        newResult.push(row);
      }
    } else {
      newResult.push(row);
    }
  }

  res.status(200).json(new ApiResponse(200, { result }, "Challan number created successfully"));
})

const getBillForDebitNoteDropDown = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const supplier_id = req.query.supplier_id;
  const is_current = req.query.is_current || 1;
  const type = req.query.type;
  let result = null;

  let end = 2025

  if (!end) {
    throw new ApiError(400, "Please provide end year");
  }

  if (!type || (!supplier_id && type === "discount_note")) {
    throw new ApiError(400, "Invalid request parameters provided, type and supplier_id are required");
  }

  switch (type) {
    case "discount_note":
      result = await models.sequelize.query(
        `SELECT invoice_no AS bill_no, id AS bill_id, 'yarn_bills' AS model 
        FROM yarn_bills 
        WHERE company_id=${company_id} 
        AND supplier_company_id=${supplier_id} 
        AND ${getSQLCondition(end, 'bill_date')}
        AND is_paid = 0

        UNION ALL

        SELECT jtb.invoice_no AS bill_no, jtb.id AS bill_id, 'job_taka_bills' AS model 
        FROM job_taka_bills jtb 
        JOIN job_taka_challan jtc ON jtc.id=jtb.taka_challan_id
        WHERE jtc.supplier_id=${supplier_id} 
        AND jtc.company_id=${company_id} 
        AND ${getSQLCondition(end, 'jtc.createdAt')}
        AND jtb.is_paid = 0


        UNION ALL

        SELECT invoice_number AS bill_no, id AS bill_id, 'receive_size_beam_bill' AS model 
        FROM receive_size_beam_bill AS rsbb
        WHERE company_id=${company_id} 
        AND supplier_id=${supplier_id} 
        AND ${getSQLCondition(end, 'bill_date')}
        AND status="unpaid"
        
        UNION ALL

        SELECT jtb.invoice_no AS bill_no, jtb.id AS bill_id, 'purchase_taka_bills' AS model 
        FROM purchase_taka_bills jtb 
        JOIN purchase_taka_challan jtc ON jtc.id=jtb.taka_challan_id
        WHERE jtc.company_id=${company_id} 
        AND supplier_id=${supplier_id} 
        AND ${getSQLCondition(end, 'jtb.createdAt')} 
        AND jtb.is_paid = 0

        UNION ALL

        SELECT jrb.invoice_no AS bill_no, jrb.id AS bill_id, 'job_rework_bill' as model 
        FROM job_rework_bill jrb
        JOIN job_rework_challan jrc ON jrc.id=jrb.job_rework_challan_id
        WHERE jrc.company_id=${company_id} 
        AND supplier_id=${supplier_id} 
        AND ${getSQLCondition(end, 'jrb.bill_date')} 
        AND jrb.is_paid = 0
        
        UNION ALL

        SELECT invoice_no AS bill_no, id as bill_id, 'general_purchase_entries' AS model 
        from general_purchase_entries 
        WHERE company_id=${company_id} 
        AND supplier_id=${supplier_id}  
        AND ${getSQLCondition(end, 'createdAt')}
        AND is_paid=0;
        ` ,
        {
          type: models.sequelize.QueryTypes.SELECT,
        }
      );
      break;
    case "claim_note":

      result = await models.sequelize.query(
        `SELECT invoice_no AS bill_no, id AS bill_id, 'yarn_bills' AS model 
        FROM yarn_bills 
        WHERE company_id=${company_id} 
        AND ${getSQLCondition(end, 'createdAt')}
        AND is_paid = 0

        UNION ALL

        SELECT jtb.invoice_no AS bill_no, jtb.id AS bill_id, 'job_taka_bills' AS model 
        FROM job_taka_bills jtb 
        JOIN job_taka_challan jtc ON jtc.id=jtb.taka_challan_id
        WHERE jtc.company_id=${company_id} 
        AND ${getSQLCondition(end, 'jtc.createdAt')}
        AND jtb.is_paid = 0

        UNION ALL

        SELECT invoice_number AS bill_no, id AS bill_id, 'receive_size_beam_bill' AS model 
        FROM receive_size_beam_bill AS rsbb
        WHERE company_id=${company_id} 
        AND ${getSQLCondition(end, 'rsbb.bill_date')}
        AND status="unpaid"
        
        UNION ALL

        SELECT invoice_no AS bill_no, id as bill_id, 'general_purchase_entries' AS model 
        from general_purchase_entries 
        WHERE company_id=${company_id}  
        AND ${getSQLCondition(end, 'createdAt')}
        AND is_paid=0


        UNION ALL

        SELECT jtb.invoice_no AS bill_no, jtb.id AS bill_id, 'purchase_taka_bills' AS model 
        FROM purchase_taka_bills jtb 
        JOIN purchase_taka_challan jtc ON jtc.id=jtb.taka_challan_id
        WHERE jtc.company_id=${company_id} AND ${getSQLCondition(end, 'jtb.createdAt')} AND jtb.is_paid = 0


        UNION ALL

        SELECT jrb.invoice_no AS bill_no, jrb.id AS bill_id, 'job_rework_bill' as model 
        FROM job_rework_bill jrb
        JOIN job_rework_challan jrc ON jrc.id=jrb.job_rework_challan_id
        WHERE jrc.company_id=${company_id} AND ${getSQLCondition(end, 'jrb.bill_date')} AND jrb.is_paid = 0;
        `,
        {
          type: models.sequelize.QueryTypes.SELECT,
        }
      );
      break;
    default:
      break;
  }


  let data = []

  for (let bill of result) {
    const debit_note_exist = await models.debit_note_details.findOne({
      where: {
        bill_id: bill.bill_id,
        model: bill.model
      }
    })


    if (!debit_note_exist && type === "discount_note") {
      data.push(bill)
      continue;
    } else {
      if (type === "claim_note")
        data.push(bill)
    }
  }

  res
    .status(200)
    .json(new ApiResponse(200, { result: data }, "Bill number created successfully"));
});

const getBillForCreditNoteDropDown = catchAsync(async (req, res) => {
  // late payment supplier_id or party_id 
  // claim note no supplier filter year filter 
  // discount note ma supplier_id or party_id 
  const user_id = req.user.id || 1;
  const company_id = req.query.company_id;
  const supplier_id = req.query.supplier_id;
  const is_current = req.query.is_current || 1;
  const type = req.query.type;
  let result = null;
  let party_id = req.query.party_id

  let end = req.query.end || 2025

  let bills = []

  if (!type) {
    throw new ApiError(400, "Invalid request parameters provided, type is required");
  }

  switch (type) {
    case "claim_note":
      if (!party_id && !supplier_id && type === "discount_note") {
        throw new ApiError(400, "Invalid request parameters provided, party_id and supplier_id are required");
      }

      let is_end_filter_1 = true
      if (type === "claim_note" && !end) {
        throw new ApiError(400, "Please provide end year");
      }

      let is_credit_note_condition_1 = !is_end_filter_1 ? ` AND (cnd.id IS NULL OR (cn.credit_note_type != "late" AND cnd.id IS NOT NULL))` : ''



      let queryMain_1 = `SELECT
          NULL AS party_id,
          sc.supplier_id,
          sb.id AS bill_id,
          'sale_bills' AS model,
          sb.invoice_no AS bill_no,
          sb.createdAt,
          sb.total_taka AS taka,
          sb.total_meter AS meter,
          sb.amount,
          sb.due_days,
          sb.net_amount
        FROM
          sale_bills sb
          JOIN sale_challans sc ON sc.id = sb.sale_challan_id
        LEFT JOIN credit_note_details cnd ON cnd.bill_id = sb.id
        LEFT JOIN credit_notes cn ON cn.id = cnd.credit_note_id
        WHERE
          sb.is_paid = 0
          AND sb.company_id = ${company_id}
          AND sb.deletedAt IS NULL
          ${is_credit_note_condition_1}
          ${is_end_filter_1 ? `AND ${getSQLCondition(end, 'sb.createdAt')}` : ""}
        
        
          UNION
        
          SELECT
          jgsb.party_id AS party_id,
          NULL AS supplier_id,
          jgsb.id AS bill_id,
          'job_gray_sale_bill' AS model,
          jgsb.invoice_no AS bill_no,
          jgsb.createdAt,
          jgsb.total_taka AS taka,
          jgsb.total_meter AS meter,
          jgsb.amount,
          jgsb.due_days AS due_days,
          jgsb.net_amount
        FROM
          job_gray_sale_bill jgsb
          LEFT JOIN credit_note_details cnd ON cnd.bill_id = jgsb.id
          LEFT JOIN credit_notes cn ON cn.id = cnd.credit_note_id
        WHERE
          jgsb.is_paid = 0
          AND jgsb.company_id = ${company_id}
          AND jgsb.deletedAt IS NULL
          ${is_credit_note_condition_1}
          ${is_end_filter_1 ? `AND ${getSQLCondition(end, 'jgsb.createdAt')}` : ""}
          
          
          UNION 
  
          SELECT
          null AS party_id,
          jw.supplier_id AS supplier_id,
          jgsb.id AS bill_id,
          'job_work_bills' AS model,
          jgsb.invoice_no AS bill_no,
          jgsb.bill_date AS createdAt,
          jw.quantity AS taka,
          jw.kg AS meter,
          jgsb.amount,
          jgsb.due_date AS due_days,
          jgsb.net_amount
        FROM job_work_bills jgsb
        JOIN job_works jw ON jgsb.job_work_id=jw.id
          LEFT JOIN credit_note_details cnd ON cnd.bill_id = jgsb.id
          LEFT JOIN credit_notes cn ON cn.id = cnd.credit_note_id
        WHERE
          jgsb.is_paid = 0
          AND jgsb.company_id = ${company_id}
          AND jgsb.deletedAt IS NULL
          ${is_credit_note_condition_1}
          ${is_end_filter_1 ? `AND ${getSQLCondition(end, 'jgsb.createdAt')}` : ""}
          `;

      bills = await models.sequelize.query(queryMain_1, {
        type: models.sequelize.QueryTypes.SELECT
      })
      break;
    case "discount_note":

      if (!party_id && !supplier_id && type === "discount_note") {
        throw new ApiError(400, "Invalid request parameters provided, party_id and supplier_id are required");
      }

      let is_end_filter = false
      if (type === "claim_note" && !end) {
        throw new ApiError(400, "Please provide end year");
      }
      is_end_filter = type === "claim_note"

      let is_credit_note_condition = !is_end_filter ? ` AND (cnd.id IS NULL OR (cn.credit_note_type != "late" AND cnd.id IS NOT NULL))` : ''



      let queryMain = `SELECT
        NULL AS party_id,
        sc.supplier_id,
        sb.id AS bill_id,
        'sale_bills' AS model,
        sb.invoice_no AS bill_no,
        sb.createdAt,
        sb.total_taka AS taka,
        sb.total_meter AS meter,
        sb.amount,
        sb.due_days,
        sb.net_amount
      FROM
        sale_bills sb
        JOIN sale_challans sc ON sc.id = sb.sale_challan_id
      LEFT JOIN credit_note_details cnd ON cnd.bill_id = sb.id
      LEFT JOIN credit_notes cn ON cn.id = cnd.credit_note_id
      WHERE
        sb.is_paid = 0
        AND sb.company_id = ${company_id}
        AND sb.deletedAt IS NULL
        ${is_credit_note_condition}
        ${is_end_filter ? `AND ${getSQLCondition(end, 'sb.createdAt')}` : ""}

        UNION 

        SELECT
        NULL AS party_id,
        sc.supplier_id,
        sb.id AS bill_id,
        'beam_sale_bill' AS model,
        sb.invoice_no AS bill_no,
        sb.createdAt,
        null AS taka,
        sc.total_meter AS meter,
        sb.amount,
        sb.due_date,
        sb.net_amount
      FROM
        beam_sale_bill sb
        JOIN beam_sale sc ON sc.id = sb.beam_sale_id
      LEFT JOIN credit_note_details cnd ON cnd.bill_id = sb.id
      LEFT JOIN credit_notes cn ON cn.id = cnd.credit_note_id
      WHERE
        sb.is_paid = 0
       AND sb.company_id = ${company_id}
        AND sb.deletedAt IS NULL
      ${is_credit_note_condition} ${is_end_filter ? `AND ${getSQLCondition(end, 'sb.createdAt')}` : ""}
      
        UNION
      
        SELECT
        NULL AS party_id,
        ys.supplier_id,
        ysb.id AS bill_id,
        'yarn_sale_bills' AS model,
        ysb.invoice_no AS bill_no,
        ysb.createdAt,
        NULL AS taka,
        ys.kg AS meter,
        ysb.amount,
        ysb.due_date AS due_days,
        ysb.net_amount
      FROM
        yarn_sale_bills ysb
        JOIN yarn_sales ys ON ysb.yarn_sale_id = ys.id
        LEFT JOIN credit_note_details cnd ON cnd.bill_id = ysb.id
        LEFT JOIN credit_notes cn ON cn.id = cnd.credit_note_id
      WHERE
        ysb.is_paid = 0
        AND ysb.company_id = ${company_id}
        AND ysb.deletedAt IS NULL
        ${is_credit_note_condition}
        ${is_end_filter ? `AND ${getSQLCondition(end, 'ysb.createdAt')}` : ""}
      
        UNION
      
        SELECT
        jgsb.party_id AS party_id,
        NULL AS supplier_id,
        jgsb.id AS bill_id,
        'job_gray_sale_bill' AS model,
        jgsb.invoice_no AS bill_no,
        jgsb.createdAt,
        jgsb.total_taka AS taka,
        jgsb.total_meter AS meter,
        jgsb.amount,
        jgsb.due_days AS due_days,
        jgsb.net_amount
      FROM
        job_gray_sale_bill jgsb
        LEFT JOIN credit_note_details cnd ON cnd.bill_id = jgsb.id
        LEFT JOIN credit_notes cn ON cn.id = cnd.credit_note_id
      WHERE
        jgsb.is_paid = 0
        AND jgsb.company_id = ${company_id}
        AND jgsb.deletedAt IS NULL
        ${is_credit_note_condition}
        ${is_end_filter ? `AND ${getSQLCondition(end, 'jgsb.createdAt')}` : ""}
        
        
        UNION 

        SELECT
        null AS party_id,
        jw.supplier_id AS supplier_id,
        jgsb.id AS bill_id,
        'job_work_bills' AS model,
        jgsb.invoice_no AS bill_no,
        jgsb.bill_date AS createdAt,
        jw.quantity AS taka,
        jw.kg AS meter,
        jgsb.amount,
        jgsb.due_date AS due_days,
        jgsb.net_amount
      FROM job_work_bills jgsb
      JOIN job_works jw ON jgsb.job_work_id=jw.id
        LEFT JOIN credit_note_details cnd ON cnd.bill_id = jgsb.id
        LEFT JOIN credit_notes cn ON cn.id = cnd.credit_note_id
      WHERE
        jgsb.is_paid = 0
        AND jgsb.company_id = ${company_id}
        AND jgsb.deletedAt IS NULL
        ${is_credit_note_condition}
        ${is_end_filter ? `AND ${getSQLCondition(end, 'jgsb.createdAt')}` : ""}
        `;

      console.log(queryMain)
      bills = await models.sequelize.query(queryMain, {
        type: models.sequelize.QueryTypes.SELECT
      })
      break;
    case "late_payment":

      const is_time_filters = false;
      if (!end) {
        throw new ApiError(400, "Invalid request parameters provided, end year is required");
      }

      const query = `SELECT jtb.id AS bill_id, 
               jtb.invoice_no AS bill_no, 
               jtb.amount, 
               jtb.net_amount, 
               jtb.bill_date, 
               jtb.due_date, 
               jtb.TDS_value AS tds,
               bp.part_payment AS part_payment,
               bp.tds AS bp_tds,
               bp.less_percentage AS less_percentage,
               bp.plus_percentage AS plus_percentage, 
               'purchase_taka_bills' AS model,
               jtb.paid_amount,
            jtc.total_meter AS meters,
            jtc.total_taka AS taka,
            jtc.supplier_id 
        FROM purchase_taka_bills jtb
        JOIN purchase_taka_challan jtc ON jtc.id = jtb.taka_challan_id 
        LEFT JOIN credit_note_details cnd ON cnd.bill_id=jtb.id AND cnd.model="purchase_taka_bills"
        LEFT JOIN credit_notes cn ON cnd.credit_note_id=cn.id
        LEFT JOIN bill_payments bp ON jtb.id = bp.bill_id
          AND bp.createdAt = (
              SELECT MAX(createdAt)
              FROM bill_payments
              WHERE bill_id = jtb.id
              AND model = 'purchase_taka_bills'
          )
        WHERE jtb.deletedAt IS NULL
        AND jtc.deletedAt IS NULL
        AND jtb.is_paid = 0 AND jtb.company_id=${company_id}
        ${is_time_filters
          ? ` AND jtb.createdAt BETWEEN '${from_date}' AND '${to_date}'`
          : ` AND ${getSQLCondition(end, 'jtb.createdAt')}`}
     
        UNION ALL
      
        SELECT 
        jtb.id AS bill_id, 
        jtb.invoice_no AS bill_no, 
        jtb.amount, 
        jtb.net_amount, 
        jtb.bill_date, 
        jtb.due_date, 
        jtb.TDS_value AS tds,
        bp.part_payment AS part_payment,
        bp.tds AS bp_tds,
        bp.less_percentage AS less_percentage,
        bp.plus_percentage AS plus_percentage, 
        'job_taka_bills' AS model,
        null as paid_amount,
        jtc.total_meter AS meters,
        jtc.total_taka AS taka,
        jtc.supplier_id 
      FROM 
        job_taka_bills jtb
      JOIN 
        job_taka_challan jtc ON jtc.id = jtb.taka_challan_id
      LEFT JOIN credit_note_details cnd ON cnd.bill_id=jtb.id AND cnd.model="job_taka_bills"
        LEFT JOIN credit_notes cn ON cnd.credit_note_id=cn.id
      LEFT JOIN 
        bill_payments bp ON jtb.id = bp.bill_id
        AND bp.createdAt = (
            SELECT 
                MAX(bp_inner.createdAt)
            FROM 
                bill_payments bp_inner
            WHERE 
                bp_inner.bill_id = jtb.id
                AND bp_inner.model = 'job_taka_bills'
        ) WHERE jtb.company_id=${company_id}
        ${is_time_filters
          ? ` AND jtb.bill_date BETWEEN '${from_date}' AND '${to_date}'`
          : ` AND ${getSQLCondition(end, 'jtb.bill_date')}`}
    
        
        UNION ALL
        
        SELECT yb.id AS bill_id, 
               yb.invoice_no AS bill_number, 
               SUM(ybd.quantity_amount) AS amount, 
               yb.net_amount, 
               yb.bill_date, 
               yb.due_date, 
               yb.TDS_amount AS tds, 
               bp.part_payment AS part_payment,
               bp.tds AS bp_tds,
               bp.less_percentage AS less_percentage,
               bp.plus_percentage AS plus_percentage,
               'yarn_bills' AS model,
               yb.paid_amount,
               NULL AS meter,
               NULL AS taka,
               yb.supplier_company_id AS supplier_id
        FROM yarn_bills yb
        JOIN yarn_bill_detail ybd ON yb.id = ybd.bill_id
        LEFT JOIN credit_note_details cnd ON cnd.bill_id=yb.id AND cnd.model="yarn_bills"
        LEFT JOIN credit_notes cn ON cnd.credit_note_id=cn.id
        LEFT JOIN bill_payments bp ON yb.id = bp.bill_id
          AND bp.createdAt = (
              SELECT MAX(createdAt)
              FROM bill_payments
              WHERE bill_id = yb.id
              AND model = 'yarn_bills'
          )
        WHERE yb.deletedAt IS NULL
        AND ybd.deletedAt IS NULL
        AND yb.is_paid = false
       AND yb.company_id=${company_id}
       ${is_time_filters
          ? ` AND yb.bill_date BETWEEN '${from_date}' AND '${to_date}'`
          : ` AND ${getSQLCondition(end, 'yb.bill_date')}`}
        GROUP BY yb.id, yb.invoice_no, yb.net_amount, yb.bill_date, yb.due_date, yb.TDS_amount, bp.part_payment, bp.tds, bp.less_percentage, bp.plus_percentage
        
        UNION ALL
        
        SELECT 
        jtb.id AS bill_id, 
        jtb.invoice_no AS bill_no, 
        jtb.main_total as amount, 
        jtb.after_tds_amount AS net_amount, 
        jtb.createdAt AS bill_date, 
        jtb.due_date, 
        jtb.tds_percentable AS tds,
        bp.part_payment AS part_payment,
        bp.tds AS bp_tds,
        bp.less_percentage AS less_percentage,
        bp.plus_percentage AS plus_percentage, 
        'general_purchase_entries' AS model,
        jtb.paid_amount as paid_amount,
        null AS meters,
        null AS taka,
        jtb.supplier_id 
      FROM 
        general_purchase_entries jtb
      LEFT JOIN credit_note_details cnd ON cnd.bill_id=jtb.id AND cnd.model="general_purchase_entries"
        LEFT JOIN credit_notes cn ON cnd.credit_note_id=cn.id
      LEFT JOIN 
        bill_payments bp ON jtb.id = bp.bill_id
        AND bp.createdAt = (
            SELECT 
                MAX(bp_inner.createdAt)
            FROM 
                bill_payments bp_inner
            WHERE 
                bp_inner.bill_id = jtb.id
                AND bp_inner.model = 'general_purchase_entries'
        ) 
		   WHERE jtb.company_id=${company_id}
         ${is_time_filters
          ? ` AND jtb.createdAt BETWEEN '${from_date}' AND '${to_date}'` : ` AND ${getSQLCondition(end, 'jtb.createdAt')}`}

        UNION ALL
 

        SELECT 
        jtb.id AS bill_id, 
        jtb.invoice_no AS bill_no, 
        jtb.amount as amount, 
        jtb.net_amount AS net_amount, 
        jtb.bill_date AS bill_date, 
        jtb.due_date, 
        null AS tds,
        bp.part_payment AS part_payment,
        bp.tds AS bp_tds,
        bp.less_percentage AS less_percentage,
        bp.plus_percentage AS plus_percentage, 
        'job_rework_bill' AS model,
        jtb.paid_amount as paid_amount,
        null AS meters,
        null AS taka,
        jtc.supplier_id 
      FROM 
        job_rework_bill jtb
      JOIN job_rework_challan jtc ON jtc.id = jtb.job_rework_challan_id
      LEFT JOIN credit_note_details cnd ON cnd.bill_id=jtb.id AND cnd.model="job_rework_bill"
        LEFT JOIN credit_notes cn ON cnd.credit_note_id=cn.id
      LEFT JOIN 
        bill_payments bp ON jtb.id = bp.bill_id
        AND bp.createdAt = (
            SELECT 
                MAX(bp_inner.createdAt)
            FROM 
                bill_payments bp_inner
            WHERE 
                bp_inner.bill_id = jtb.id
                AND bp_inner.model = 'job_rework_bill'
        ) WHERE jtb.company_id=${company_id}
          ${is_time_filters
          ? ` AND jtb.createdAt BETWEEN '${from_date}' AND '${to_date}'` : ` AND ${getSQLCondition(end, 'jtb.createdAt')}`}

        UNION ALL 

        
        SELECT rsb.id AS bill_id, 
               rsb.bill_number AS bill_number, 
               rsb.amount AS amount, 
               rsb.net_amount AS net_amount, 
               rsb.bill_date AS bill_date, 
               rsb.due_date AS due_date, 
               0 AS tds, 
               bp.part_payment AS part_payment,
               bp.tds AS bp_tds,
               bp.less_percentage AS less_percentage,
               bp.plus_percentage AS plus_percentage,
               'receive_size_beam_bill' AS model,
               rsb.paid_amount,
               rsb.total_meter AS meter,
               rsb.total_taka AS taka,
               rsb.supplier_id
        FROM receive_size_beam_bill rsb
        LEFT JOIN credit_note_details cnd ON cnd.bill_id=rsb.id AND cnd.model="receive_size_beam_bill"
        LEFT JOIN credit_notes cn ON cnd.credit_note_id=cn.id
        LEFT JOIN bill_payments bp ON rsb.id = bp.bill_id
          AND bp.createdAt = (
              SELECT MAX(createdAt)
              FROM bill_payments
              WHERE bill_id = rsb.id
              AND model = 'receive_size_beam_bill'
          )
        WHERE rsb.deletedAt IS NULL
        AND rsb.status = 'unpaid' AND rsb.company_id=${company_id}
        ${is_time_filters
          ? ` AND rsb.bill_date BETWEEN '${from_date}' AND '${to_date}'`
          : ` AND ${getSQLCondition(end, 'rsb.bill_date')}`}`

      bills = await models.sequelize.query(query, {
        type: models.sequelize.QueryTypes.SELECT,
        raw: true
      })
      break;
    default:
      break;
  }

  let party;
  let supplier;
  if (bills.length > 0 && (type === "discount_note" || type === "late_payment") && (supplier_id || party_id)) {
    party = await userService.findOneUser({
      where: {
        id: party_id || null
      },
      include: [
        {
          model: models.parties,
        },
      ],
    })

    supplier = await userService.findOneUser({
      where: {
        id: supplier_id || null
      },
      include: [
        {
          model: models.supplier,
        },
      ],
    })
    bills = bills.filter(bill => {
      return (Number(bill.supplier_id) === Number(supplier_id) || Number(bill.party_id) === Number(party_id))
    })
  }

  if (bills.length > 0 && (type === "claim_note")) {
    bills = await Promise.all(
      bills.map(async (bill) => {
        if (bill.supplier_id) {
          const supplier = await userService.findOneUser({
            where: { id: bill.supplier_id },
            include: [
              {
                model: models.supplier,
              },
            ],
          });
          bill.supplier = supplier;
        }

        if (bill.party_id) {
          const party = await userService.findOneUser({
            where: { id: bill.party_id },
            include: [
              {
                model: models.parties,
              },
            ],
          });
          bill.party = party;
        }

        return bill; // Return the modified bill
      })
    );
  }

  let filterBills = []
  if (type !== "claim_note") {
    // if there was any credit note exist then filter out those bills
    for (let bill of bills) {
      const credit_note_exist = await models.credit_note_details.findOne({
        where: {
          bill_id: bill.bill_id,
          model: bill.model
        }
      })

      if (!credit_note_exist) {
        filterBills.push(bill)
      }
    }
  } else {
    filterBills = bills
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { bills: filterBills, supplier, party }, "Bill number created successfully"));
})

const debitNoteList = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  let { page, pageSize, company_id, party_id, quality_id, fromDate, toDate, debit_note_type, supplier_id, id } = req.query

  let order = [['id', 'DESC']]
  let condition = {
    company_id
  }

  if (debit_note_type) {

    if (debit_note_type === 'purchase_return') {
      condition.debit_note_type = {
        [Op.in]: ['genral_purchase_retrurn','recive_size_beam_return', 'purchase_return', 'yarn_return']
      }
    } else {
      condition.debit_note_type = debit_note_type
    }
  }

  if (party_id) {
    condition.party_id = party_id
  }

  if (supplier_id) {
    condition.supplier_id = supplier_id
  }

  if (quality_id) {
    condition.quality_id = quality_id
  }

  if (fromDate && toDate) {
    condition.createdAt = createDateRange(fromDate, toDate)
  }

  if (id) {
    condition.id = id;
  }

  const debitNotes = await models.debit_notes.findAndCountAll({
    where: condition,
    include: [
      {
        model: models.users,
      },
      {
        model: models.sale_challans,
      },
      {
        model: models.inhouse_quality,
      },
      {
        model: models.gray_orders,
      },
      {
        model: models.parties,
        include: [
          {
            model: models.users
          }
        ]
      },
      {
        model: models.supplier,
        include: [
          {
            model: models.users
          }
        ]
      },
      {
        model: models.debit_note_details
      },
      {
        model: models.yarn_receive_challans
      },
      {
        model: models.yarn_challan_return,
        include: [{
          model: models.yarn_receive_challans
        }]
      },
      {
        model: models.purchase_taka_challan
      }, {
        model: models.recevice_size_beam_return,
        include: [{
          model: models.receive_size_beam
        }]
      }, {
        model: models.purchased_return,
        include: [{
          model: models.purchase_taka_challan
        }]
      }
    ],
    distinct: true,
    order
  });

  const acc = debitNotes.rows.reduce((acc, item) => {
    acc.total_bill_amounts += Number(item.net_amount || 0)
    return acc;
  }, {
    total_bill_amounts: 0
  });
  
  
  
  
  const row = debitNotes.rows.slice(page * pageSize, (page + 1) * pageSize);
  let resultReport = []
  for (let item of row) {

    // Debit note information 
    let debit_note_data = {} ; 
    if (["purchase_return", "recive_size_beam_return", "yarn_return", "genral_purchase_retrurn"]?.includes(item.debit_note_type)){
      debit_note_data[item.model] = item.bill_id;   
    } else[
      item.debit_note_details.map((element) =>{
        debit_note_data[element.model] = element.bill_id ; 
      })
    ]

    let condition = Object.entries(debit_note_data).map(
      ([model, bill_id]) => `(model = '${model}' and bill_id = ${bill_id})`
    ).join(" OR ");
    
    // Check payment related data if model !== "debit_notes"
    let bill_payment_check = undefined ; 
    
    if (item.model == "debit_notes"){
      bill_payment_check = `select * from bill_payments bp where bp.company_id = ${company_id} and bp.bill_id = ${item.id} and bp.model = 'debit_notes'`
    } else {
      bill_payment_check = `SELECT * FROM bill_payments WHERE company_id = ${company_id} AND (${condition})`;
      bill_payment_check = await models.sequelize.query(bill_payment_check, {
        type: models.sequelize.QueryTypes.SELECT,
        raw: true
      })
    }

    if (bill_payment_check?.length > 0){
      item.dataValues.interest_pay_date = bill_payment_check[0]?.createdAt ; 
      item.dataValues.isPaymentExist = true  ;
    } else {
      item.dataValues.isPaymentExist = false ; 
    }
    resultReport.push(item)
  }

  res.status(200).json(new ApiResponse(200, { debitNotes: { rows: resultReport, count: debitNotes.count, ...acc } }, "Credit note list created successfully"));
})

const debitNoteById = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  const id = req.params.id;

  const debitNotes = await models.debit_notes.findOne({
    where: {
      id,
      company_id
    },
    include: [
      {
        model: models.users,
      },
      {
        model: models.sale_challans,
      },
      {
        model: models.inhouse_quality,
      },
      {
        model: models.gray_orders,
      },
      {
        model: models.parties,
        include: [
          {
            model: models.users
          }
        ]
      },
      {
        model: models.supplier,
        include: [
          {
            model: models.users
          }
        ]
      },
      {
        model: models.debit_note_details
      },
      {
        model: models.yarn_receive_challans
      },
      {
        model: models.purchase_taka_challan
      }
    ]
  });

  res.status(200).json(new ApiResponse(200, { debitNotes }, "Debit note list created successfully"));
})


const deleteDebitNote = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const id = req.params.id;

  const debitNote = await models.debit_notes.findOne({
    where: {
      id,
      company_id
    }
  });
  if (!debitNote) {
    throw new ApiError(404, "Debit note not found");
  }


  switch (debitNote.debit_note_type) {
    case "recive_size_beam_return":
      const recevice_size_beam_return_id = debitNote.recevice_size_beam_return_id
      const receive_size_beam_id = debitNote.receive_size_beam_id

      await models.recieve_size_beam_details.update({
        is_return: 0,
        recevice_size_beam_return_id: null
      }, {
        where: {
          recevice_size_beam_return_id
        }
      })

      await models.recevice_size_beam_return.destroy({
        where: {
          id: recevice_size_beam_return_id
        }
      })

      break;
    case "purchased_return":
      const purchase_return_id = debitNote.purchase_return_id
      const purchase_challan_id = debitNote.purchase_challan_id

      await models.purchase_challan_detail.update({
        is_return: 0,
        purchase_return_id: null
      }, {
        where: {
          purchase_return_id
        }
      })

      await models.purchased_return.destroy({
        where: {
          id: purchase_return_id
        }
      })
      break;
    case "yarn_return":
      const yarn_return_id = debitNote.yarn_return_id
      const yarn_receive_challan_id = debitNote.yarn_receive_challan_id

      await models.yarn_receive_challans.update({
        is_return: 0,
        yarn_challan_return_id: null
      }, {
        yarn_challan_return_id: yarn_return_id
      })

      await models.yarn_challan_return.destroy({
        where: {
          id: yarn_return_id
        }
      })
      break;
    default:
      console.log("Invalid debit note type for switch case")
  }


  await models.debit_notes.destroy({
    where: {
      id,
      company_id
    }
  })

  await models.debit_note_details.destroy({
    where: {
      debit_note_id : id
    }
  })


  res.locals.messages = "Debit note deleted successfully"
  res.status(200).json(new ApiResponse(200, null, "Debit note deleted successfully"));
})

const accountSaleReport = catchAsync(async (req, res) => {
  const company_id = req.query.company_id
  const { fromDate, toDate } = req.query
  const is_gray = req.query.is_gray || true

  if (!fromDate || !toDate) {
    return res.status(400).json(new ApiResponse(400, {}, "Please provide fromDate and toDate"));
  }

  const companyQuality = await models.inhouse_quality.findAll({
    where: {
      company_id
    }
  })

  if (companyQuality.length == 0) {
    return res.status(200).json(new ApiResponse(200, null, "Please create quality for this company"));
  }

  let inhouseSalesReport = []
  let purchaseSaleReport = []
  let jobSaleReport = []
  
  for (const quality of companyQuality) {
    const saleChallans = await models.sale_challans.findAll({
      where: {
        quality_id: quality.id,
        is_gray,
        createdAt: createDateRange(fromDate, toDate), 
        bill_status: {[Op.ne]: "pending"}
      },
      include: [
        {
          model: models.sale_challan_details,
        },
        {
          model: models.sale_bills
        }
      ],
    });

    if (!saleChallans.length) {
      continue;
    }

    let return_ids = [] ; 
    let return_data = {} ; 

    let inhouse_meter = 0 ; 
    let inhouse_weight = 0 ;
    let inhouse_amount = 0 ; 
    let inhouse_return_meter = 0 ; 
    let inhouse_return_amount = 0  ; 
    let inhouse_taka_return_info = {} ; 

    let purchase_meter = 0 ; 
    let purchase_weight = 0 ; 
    let purchase_amount = 0 ; 
    let purchase_return_meter = 0
    let purchasse_return_amount = 0
    let purchase_taka_return_info = {} ; 

    let job_meter = 0 ; 
    let job_weight = 0; 
    let job_amount = 0 ; 
    let job_return_meter = 0 ; 
    let jon_return_amount = 0 ; 
    let job_taka_return_info = {} ; 

    const AmountCalculcation = (meter, rate, discount_value, SGST_value, CGST_value, IGST_value, TCS_value) => {
      let amount = (+meter) * (+rate) ; 
      let discountAmount = ((+amount) * (+discount_value || 0)) / 100 ; 
      amount = +amount - +discountAmount ; 

      let SGST_amount = (+amount * +(SGST_value || 0))/ 100 ;
      let CGST_amount = (+amount * +(CGST_value || 0)) / 100 ; 
      let IGST_amount = (+amount * +(IGST_value || 0 )) / 100 ; 

      let beforeTCS_amount = +amount + +SGST_amount + +CGST_amount + +IGST_amount ; 
      let TCS_amount = (+beforeTCS_amount * +(TCS_value || 0)) / 100 ; 
      let final_amount = +amount + +SGST_amount + +CGST_amount + +IGST_amount + +TCS_amount ; 

      return parseFloat(final_amount).toFixed(2)
    }

    function calculateFinalNetAmount(netAmount, sgstRate, cgstRate, igstRate, tcsRate, tdsRate) {
  
      try {
        
        // Ensure all inputs are numbers
        netAmount = parseFloat(netAmount);
        sgstRate = parseFloat(sgstRate);
        cgstRate = parseFloat(cgstRate);
        igstRate = parseFloat(igstRate);
        tcsRate = parseFloat(tcsRate);
        tdsRate = parseFloat(tdsRate);
      
        // Validate inputs to avoid NaN issues
        if (isNaN(netAmount) || isNaN(sgstRate) || isNaN(cgstRate) || isNaN(igstRate) || isNaN(tcsRate) || isNaN(tdsRate)) {
          
        }
      
        // Step 1: Calculate tax amounts (SGST, CGST, IGST)
        const sgstAmount = netAmount * (sgstRate / 100);
        const cgstAmount = netAmount * (cgstRate / 100);
        const igstAmount = netAmount * (igstRate / 100);
      
        // Step 2: Calculate TCS and TDS amounts
        const tcsAmount = netAmount * (tcsRate / 100);
        const tdsAmount = netAmount * (tdsRate / 100);
      
        // Step 3: Calculate the final net amount (including taxes and TCS/TDS)
        const finalNetAmount = netAmount + sgstAmount + cgstAmount + igstAmount + tcsAmount - tdsAmount;
      
        // Step 4: Calculate the round-off value
        const roundedNetAmount = Math.round(finalNetAmount);
        const roundOffValue = (roundedNetAmount - finalNetAmount).toFixed(2); // Difference between rounded and actual amount
      
        // Return the results
        return {
          netAmount: netAmount.toFixed(2),
          sgstAmount: sgstAmount.toFixed(2),
          cgstAmount: cgstAmount.toFixed(2),
          igstAmount: igstAmount.toFixed(2),
          tcsAmount: tcsAmount.toFixed(2),
          tdsAmount: tdsAmount.toFixed(2),
          finalNetAmount: isNaN(finalNetAmount.toFixed(2))?0:finalNetAmount.toFixed(2),
          roundedNetAmount: roundedNetAmount.toFixed(2),
          roundOffValue: roundOffValue,
        };
      } catch (error) {
        return {
          netAmount :0 ,
          sgstAmount: 0, 
          cgstAmount: 0, 
          igstAmount: 0, 
          tcsAmount: 0, 
          tdsAmount : 0 ,
          finalNetAmount: 0, 
          roundedNetAmount: 0 , 
          roundOffValue: 0
        }
      }
      
    }

    saleChallans.forEach((saleChallan) => {
      for (const saleChallanDetail of saleChallan.sale_challan_details) {
        let rate = saleChallan?.sale_bill?.rate ; 
        let discount_value = saleChallan?.sale_bill?.discount_value ; 
        let SGST_value = saleChallan?.sale_bill?.SGST_value ; 
        let CGST_value = saleChallan?.sale_bill?.CGST_value ; 
        let IGST_value = saleChallan?.sale_bill?.IGST_value ;
        let TCS_value = saleChallan?.sale_bill?.TCS_value ;  

        switch (saleChallanDetail.model) {
          case "taka(inhouse)":
            inhouse_meter += saleChallanDetail.meter
            inhouse_weight += saleChallanDetail.weight
            inhouse_amount = AmountCalculcation(inhouse_meter, rate, discount_value, SGST_value, CGST_value, IGST_value, TCS_value) ; 
            if (saleChallanDetail.is_returned) {
              inhouse_return_meter += saleChallanDetail.meter
              inhouse_taka_return_info[saleChallanDetail?.taka_no] = {
                "return_id": saleChallanDetail?.sale_challan_return_id, 
                "meter": saleChallanDetail?.meter
              }
              return_ids.push(saleChallanDetail?.sale_challan_return_id) ;
            }
            break;
          case "purchase/trading":
            purchase_meter += saleChallanDetail.meter
            purchase_weight += saleChallanDetail.weight
            purchase_amount = AmountCalculcation(purchase_meter, rate, discount_value, SGST_value, CGST_value, IGST_value, TCS_value) ; 
            if (saleChallanDetail.is_returned) {
              purchase_return_meter += saleChallanDetail.meter
              purchase_taka_return_info[saleChallanDetail?.taka_no] = {
                "return_id": saleChallanDetail?.sale_challan_return_id, 
                "meter": saleChallanDetail?.meter
              }
              return_ids.push(saleChallanDetail?.sale_challan_return_id) ;
            }
            break;
          case "job":
            job_meter += saleChallanDetail.meter
            job_weight += saleChallanDetail.weight
            job_amount = AmountCalculcation(job_meter, rate, discount_value, SGST_value, CGST_value, IGST_value, TCS_value) ; 
            if (saleChallanDetail.is_returned) {
              job_return_meter += saleChallanDetail.meter
              job_taka_return_info[saleChallanDetail?.taka_no] = {
                "return_id": saleChallanDetail?.sale_challan_return_id, 
                "meter": saleChallanDetail?.meter
              }
              return_ids.push(saleChallanDetail?.sale_challan_return_id) ;
            }
            break;
          default:
            break;
        }
      }
    })

    return_ids = [...new Set(return_ids)];
    

    let sale_return_data = []    
    if (return_ids?.length !== 0){
      sale_return_data = await models.sequelize.query(
        `SELECT * FROM credit_notes WHERE sale_return_id IN (:return_ids);`,
        {
          replacements: { return_ids },
          type: models.sequelize.QueryTypes.SELECT,
          raw: true,
        }
      );
    }

    // Inhouse taka return amount calculation 
    Object.keys(inhouse_taka_return_info).forEach(key => {
      let sale_return_id = inhouse_taka_return_info[key]?.return_id ; 
      let sale_return_meter = inhouse_taka_return_info[key]?.meter ; 
      let return_note = sale_return_data?.find((item) => +item?.sale_return_id == +sale_return_id) ; 
      let amount = 0 ; 

      if (return_note){
        amount = (+sale_return_meter) * (+return_note?.rate) ; 
      }
      let returnAmountData = calculateFinalNetAmount(
        amount, 
        return_note?.rate || 0 , 
        return_note?.SGST_value || 0, 
        return_note?.CGST_value || 0 , 
        return_note?.IGST_value || 0 ,
        return_note?.TCS_value || 0 ,
        return_note?.extra_tex_value || 0 
      )
      inhouse_return_amount += returnAmountData?.finalNetAmount
    })

    // Purchase taka return amount calculcation 
    Object.keys(purchase_taka_return_info).forEach(key => {
      let sale_return_id = purchase_taka_return_info[key]?.return_id ; 
      let sale_return_meter = purchase_taka_return_info[key]?.meter ; 
      let return_note = sale_return_data?.find((item) => +item?.sale_return_id == +sale_return_id) ; 
      let amount = 0 ; 

      if (return_note){
        amount = (+sale_return_meter) * (+return_note?.rate) ; 
      }
      let returnAmountData = calculateFinalNetAmount(
        amount, 
        return_note?.rate || 0 , 
        return_note?.SGST_value || 0, 
        return_note?.CGST_value || 0 , 
        return_note?.IGST_value || 0 ,
        return_note?.TCS_value || 0 ,
        return_note?.extra_tex_value || 0 
      )
      purchase_return_meter += returnAmountData?.finalNetAmount
    })

    // Job taka return amount calculation 
    Object.keys(job_taka_return_info).forEach(key => {
      let sale_return_id = job_taka_return_info[key]?.return_id ; 
      let sale_return_meter = job_taka_return_info[key]?.meter ; 
      let return_note = sale_return_data?.find((item) => +item?.sale_return_id == +sale_return_id) ; 
      let amount = 0 ; 

      if (return_note){
        amount = (+sale_return_meter) * (+return_note?.rate) ; 
      }
      let returnAmountData = calculateFinalNetAmount(
        amount, 
        return_note?.rate || 0 , 
        return_note?.SGST_value || 0, 
        return_note?.CGST_value || 0 , 
        return_note?.IGST_value || 0 ,
        return_note?.TCS_value || 0 ,
        return_note?.extra_tex_value || 0 
      )
      jon_return_amount += returnAmountData?.finalNetAmount
    })

    inhouseSalesReport.push({
      quality,
      inhouse_meter,
      inhouse_weight,
      inhouse_return_meter, 
      inhouse_return_amount,
      inhouse_amount 
    })

    purchaseSaleReport.push({
      quality,
      purchase_meter,
      purchase_weight,
      purchase_return_meter, 
      purchasse_return_amount, 
      purchase_amount
    })

    jobSaleReport.push({
      quality,
      job_meter,
      job_weight,
      job_return_meter,
      job_amount,
      jon_return_amount
    })

  }
  res.status(200).json(new ApiResponse(200, {
    inhouseSalesReport,
    purchaseSaleReport,
    jobSaleReport
  }, "Account sale report created successfully"));
})

const passbookCashbookReport = catchAsync(async (req, res) => {
  const company_id = req.query.company_id


  const banks = await models.sequelize.query(`
            SELECT cbd.id as bank_id,cbd.bank_name, cbd.balance, cbd.company_id FROM company_bank_details cbd
            JOIN companies c ON cbd.company_id=c.id
            WHERE cbd.deletedAt IS NULL AND c.deletedAt IS NULL AND c.user_id = (SELECT user_id FROM companies c WHERE id=${company_id}) ;
`, {
    type: models.sequelize.QueryTypes.SELECT
  })
  if (!banks.length) {

    return res.status(200).json(new ApiResponse(200, null, "No data found"));
  }

  let cashbook_opening_report = []
  const cashbook_audit_report = []
  for (let bank of banks) {
    const result = await models.opening_balance_audit.findOne({
      where: {
        bank_id: bank.bank_id
      },
      order: [
        ['id', 'DESC']
      ]
    })

    cashbook_opening_report.push({
      ...bank,
      opening_balance_audit: result
    })
  }


  const uniqueCompanyIds = [...new Set(banks.map(bank => bank.company_id))];

  for (let c_id of uniqueCompanyIds) {
    let result = await models.cashbook_audit.findOne({
      where: {
        company_id: c_id
      },
      include: [
        {
          model: models.companies,
        }
      ],
      order: [
        ['id', 'DESC']
      ]
    })


    cashbook_audit_report.push(result)

  }


  res.status(200).json(new ApiResponse(200, {
    cashbook_opening_report,
    cashbook_audit_report
  }, "Account sale report created successfully"));
})


const turnoverReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  let condition = req.condition
  const companies = await models.sequelize.query(
    ` SELECT 
        * 
      FROM companies c
        WHERE c.deletedAt IS NULL 
        AND c.user_id = (SELECT user_id FROM companies c WHERE id=${company_id})`,
    {
      type: models.sequelize.QueryTypes.SELECT,
    }
  );

  if (!companies.length) {
    return res.status(200).json(new ApiResponse(200, null, "No data found"));
  }

  let report = [];
  for (const company of companies) {

    // Total : sale bill + gray sale bill 
    // total : credit note (sale bill ni reutrn entry)
    // total : total discount note 

    const sale_challans = await models.sale_challans.findAll({
      where: {
        ...condition,
        company_id: company.id,
      },
      attributes: ['id', 'total_taka', 'total_meter', 'total_weight'],
      include: {
        attributes: ['id', 'net_amount', 'amount'],
        model: models.sale_bills,
        required: true
      }
    });

    const sale_bill_analitics = sale_challans.reduce((acc, sale_challan) => {
      acc.total_taka += Number(sale_challan.total_taka);
      acc.total_meter += Number(sale_challan.total_meter);
      acc.total_weight += Number(sale_challan.total_weight);
      acc.total_net_amount += Number(sale_challan.sale_bill.net_amount);
      acc.total_amount += Number(sale_challan.sale_bill.amount);
      return acc;
    }, {
      total_taka: 0,
      total_meter: 0,
      total_weight: 0,
      total_net_amount: 0,
      total_amount: 0
    })

    const gray_sale_bills = await models.job_gray_sale_bill.findAll({
      where: {
        ...condition,
        company_id: company.id,
      },
      attributes: ['id', 'total_taka', 'total_meter', 'net_amount', 'amount'],
    })

    const gray_sale_bill_analitics = gray_sale_bills.reduce((acc, gray_sale_bill) => {
      acc.total_taka += Number(gray_sale_bill.total_taka);
      acc.total_meter += Number(gray_sale_bill.total_meter);
      acc.total_net_amount += Number(gray_sale_bill.net_amount);
      acc.total_amount += Number(gray_sale_bill.amount);
      return acc;
    }, {
      total_taka: 0,
      total_meter: 0,
      total_net_amount: 0,
      total_amount: 0
    })

    const credit_notes = await models.credit_notes.findAll({
      where: {
        ...condition,
        credit_note_type: CREDIT_NOTE_TYPE.SALE_RETURN,
        company_id: company.id
      },
      attributes: ['id', 'total_taka', 'total_meter', 'net_amount', 'amount'],
    })

    const credit_note_analitics = credit_notes.reduce((acc, credit_note) => {
      acc.total_taka += Number(credit_note.total_taka);
      acc.total_meter += Number(credit_note.total_meter);
      acc.total_net_amount += Number(credit_note.net_amount);
      acc.total_amount += Number(credit_note.amount);
      return acc;
    }, {
      total_taka: 0,
      total_meter: 0,
      total_net_amount: 0,
      total_amount: 0
    })

    const discount_notes = await models.credit_notes.findAll({
      where: {
        ...condition,
        credit_note_type: CREDIT_NOTE_TYPE.DISCOUNT,
        company_id: company.id
      },
      attributes: ['id', 'total_taka', 'total_meter', 'net_amount', 'amount'],
    })

    const discount_note_analitics = discount_notes.reduce((acc, discount_note) => {
      acc.total_taka += Number(discount_note.total_taka);
      acc.total_meter += Number(discount_note.total_meter);
      acc.total_net_amount += Number(discount_note.net_amount);
      acc.total_amount += Number(discount_note.amount);
      return acc;
    }, {
      total_taka: 0,
      total_meter: 0,
      total_net_amount: 0,
      total_amount: 0
    })


    report.push({
      ...company,
      sale_bill_analitics,
      gray_sale_bill_analitics,
      credit_note_analitics,
      discount_note_analitics
    });
  }

  return res
    .status(200)
    .json(
      new ApiResponse(200, report, "Account sale report created successfully")
    );
});

const monthlyTransactionReport = catchAsync(async (req, res) => {
  const { company_id, month } = req.query;

  if (!month) {
    return res.status(200).json(new ApiResponse(200, null, "pass month data"));
  }

  // Fetch particular-wise transaction information with parameterized query
  const passbook_particular_audits = await models.sequelize.query(
    `
      SELECT 
        SUM(amount) AS total_amount, 
        is_withdraw AS withdraw, 
        particular_type AS particular 
      FROM passbook_audit 
      WHERE company_id = :company_id 
        AND DATE_FORMAT(createdAt, '%m-%Y') = :month 
        AND supplier_id IS NULL 
        AND party_id IS NULL 
        AND deletedAt IS NULL
      GROUP BY is_withdraw, particular_type 
    `,
    {
      replacements: { company_id, month },
      type: models.sequelize.QueryTypes.SELECT,
    }
  );

  // Fetch supplier audits with parameterized query
  const supplier_passbook_audits = await models.sequelize.query(
    `
      SELECT 
        SUM(amount) AS total_amount, 
        is_withdraw AS withdraw, 
        supplier_id 
      FROM passbook_audit 
      WHERE company_id = :company_id 
        AND DATE_FORMAT(createdAt, '%m-%Y') = :month 
        AND deletedAt IS NULL 
        AND supplier_id IS NOT NULL 
      GROUP BY is_withdraw, supplier_id
    `,
    {
      replacements: { company_id, month },
      type: models.sequelize.QueryTypes.SELECT,
    }
  );

  // Extract supplier IDs and fetch supplier information only if IDs exist
  const supplier_ids = supplier_passbook_audits.map(element => +element.supplier_id) || [];
  let supplier_information = [];
  if (supplier_ids.length > 0) {
    supplier_information = await models.sequelize.query(
      `
        SELECT 
          supplier_name, 
          supplier_company, 
          user_id AS supplier_id 
        FROM supplier 
        WHERE user_id IN (:supplier_ids)
      `,
      {
        replacements: { supplier_ids },
        type: models.sequelize.QueryTypes.SELECT,
      }
    );
  }

  // Fetch party audits with parameterized query
  const party_passbook_audits = await models.sequelize.query(
    `
      SELECT 
        SUM(amount) AS total_amount, 
        is_withdraw AS withdraw, 
        party_id 
      FROM passbook_audit 
      WHERE company_id = :company_id 
        AND DATE_FORMAT(createdAt, '%m-%Y') = :month 
        AND deletedAt IS NULL 
        AND party_id IS NOT NULL 
      GROUP BY is_withdraw, party_id
    `,
    {
      replacements: { company_id, month },
      type: models.sequelize.QueryTypes.SELECT,
    }
  );

  // Extract party IDs and fetch party information only if IDs exist
  const party_ids = party_passbook_audits.map(element => +element.party_id) || [];
  let party_information = [];
  if (party_ids.length > 0) {
    party_information = await models.sequelize.query(
      `
        SELECT 
          u.first_name, 
          u.last_name, 
          u.id AS party_id, 
          p.company_name
        FROM users u
        INNER JOIN parties p ON u.id = p.user_id 
        WHERE u.id IN (:party_ids)
      `,
      {
        replacements: { party_ids },
        type: models.sequelize.QueryTypes.SELECT,
      }
    );
  }

  // Return the report as a JSON response
  res.status(200).json(new ApiResponse(200, { 
    particular: passbook_particular_audits, 
    supplier_passbook_audits, 
    party_passbook_audits, 
    supplier_information, 
    party_information
  }, "Account sale report created successfully"));
});

const gstr1Report = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  const user_id = req.user.id;

  const from = req.query.from;
  const to = req.query.to;

  if (!from || !to) {
    return res.status(200).json(new ApiResponse(200, null, "pass month data"));
  }

  // B2B-invoice report 
  let query = {
    where: {
      company_id,
      createdAt: createDateRange(from, to)
    }
  }

  // Yarn sale bill 
  const yarn_sale_bills = await models.yarn_sale_bills.findAll({
    attributes: {
      include: [
        [sequelize.literal("'yarn_sale_bills'"), 'model']
      ]
    },
    include: [{
      model: models.yarn_sales,
      include: [{
        model: models.yarn_stock_company,
      },
      {
        model: models.supplier,
        include: [{
          model: models.users
        }]
      }
      ]
    }],
    ...query
  })

  // Job gray sale bill
  let job_gray_sales = await models.job_gray_sale_bill.findAll({
    attributes: {
      include: [
        [sequelize.literal("'job_gray_sale_bill'"), 'model']
      ]
    },
    include: [{
      model: models.inhouse_quality
    }, {
      model: models.parties,
      as: "partie_user",
      include: [{
        model: models.users
      }]
    }],
    ...query
  })

  job_gray_sales = job_gray_sales.map(job_gray_sale => {
    job_gray_sale.dataValues.party = job_gray_sale.dataValues.partie_user

    return job_gray_sale.dataValues
  })

  // Job work bill
  const job_work_bills = await models.job_work_bills.findAll({
    attributes: {
      include: [
        [sequelize.literal("'job_work_bills'"), 'model']
      ]
    },
    include: [{
      model: models.job_works,
      include: [{
        model: models.yarn_stock_company
      }, {
        model: models.supplier,
        include: [{
          model: models.users
        }]
      }]
    }],
    ...query
  })

  // Beam sale bill
  const beam_sale_bill = await models.beam_sale_bill.findAll({
    attributes: {
      include: [
        [sequelize.literal("'beam_sale_bill'"), 'model']
      ]
    },
    include: [{
      model: models.beam_sale,
      include: [{
        model: models.inhouse_quality
      }, {
        model: models.supplier,
        include: [{
          model: models.users
        }]
      },
      {
        model: models.beam_sale_warp_deniers,
        attributes: ['inhouse_warp_id'],
        include: [{
          attributes: ['id', "yarn_stock_company_id", 'is_primary'],
          model: models.inhouse_waraping_details,
          where: {
            [Op.or]: [
              {
                is_primary: true
              }
            ]
          },
          include: {
            model: models.yarn_stock_company
          }
        }]
      }

      ]
    }],
    ...query
  })

  /// Sale bill
  let sale_bills = await models.sale_bills.findAll({
    attributes: {
      include: [
        [sequelize.literal("'sale_bills'"), 'model']
      ]
    },
    include: [{
      model: models.inhouse_quality
    }, {
      model: models.parties,
      as: "partie_user",
      include: [{
        model: models.users
      }]
    }],
    ...query
  })

  // todo : make partie_user => party 

  sale_bills = sale_bills.map(sale_bill => {
    sale_bill.dataValues.party = sale_bill.dataValues.partie_user
    return sale_bill.dataValues
  })

  // credit debit note report 

  const credit_notes = await models.credit_notes.findAll({
    attributes: {
      include: [
        [sequelize.literal("'credit_notes'"), 'model']
      ]
    },
    include: [{
      model: models.inhouse_quality
    },
    {
      model: models.yarn_stock_company
    },
    {
      model: models.credit_note_details,
      include: [{
        model: models.yarn_stock_company
      }, {
        model: models.inhouse_quality
      }, {
        model: models.job_gray_sale_bill
      }, {
        model: models.job_work_bills,
        incldue: {
          model: models.job_works
        }
      }]
    }
      , {
      model: models.parties,
      include: [{
        model: models.users
      }]
    }, {
      model: models.supplier,
      include: [{
        model: models.users
      }]
    }],
    where: {
      company_id,
      createdAt: createDateRange(from, to)
    }
  })

  // hsn wise report
  const debit_notes = await models.debit_notes.findAll({
    attributes: {
      include: [
        [sequelize.literal("'debit_notes'"), 'model']
      ]
    },
    include: [
      {
        model: models.debit_note_details,
        include: [{
          model: models.inhouse_quality
        }, {
          model: models.yarn_stock_company
        }],
        where: {
          model: {
            [Op.in]: ['beam_sale_bill', 'job_gray_sale_bill', 'yarn_sale_bills', 'sale_bills', 'job_work_bills']
          }
        }
      },
      {
        model: models.yarn_stock_company
      },
      {
        model: models.inhouse_quality
      }, {
        model: models.parties,
        include: [{
          model: models.users
        }]
      }, {
        model: models.supplier,
        include: [{
          model: models.users
        }]
      }],
    where: {
      company_id,
      createdAt: createDateRange(from, to)
    }
  })

  let b2b_invoice = [
    ...yarn_sale_bills,
    ...job_gray_sales,
    ...job_work_bills,
    ...beam_sale_bill,
    ...sale_bills
  ]

  if (!b2b_invoice.length) {
    b2b_invoice = []
  }

  let credit_debit_note = [
    ...credit_notes,
    ...debit_notes
  ]

  if (!credit_debit_note.length) {
    credit_debit_note = []
  }

  const skip_b2b_bills = b2b_invoice.filter(bill =>
    Number(bill.CGST_value) === 0 &&
    Number(bill.IGST_value) === 0 &&
    Number(bill.SGST_value) === 0
  );

  // Filter the remaining bills to calculate totals
  const valid_b2b_bills = b2b_invoice.filter(bill =>
    !(Number(bill.CGST_value) === 0 &&
      Number(bill.IGST_value) === 0 &&
      Number(bill.SGST_value) === 0)
  );

  let b2b_totals = valid_b2b_bills.reduce((acc, value) => {
    acc.voucher_count += 1;

    // Ensure valid numeric values, if not, fallback to 0
    const taxableAmount = Number(value.amount) || 0;
    const centralTax = Number(value.CGST_amount) || 0;
    const stateTax = Number(value.SGST_amount) || 0;
    const integratedTax = Number(value.IGST_amount) || 0;
    const invoiceAmount = Number(value.net_amount) || 0;

    // Accumulate the sums
    acc.taxable_amount += taxableAmount;
    acc.central_tax += centralTax;
    acc.state_tax += stateTax;
    acc.integrated_tax += integratedTax;
    acc.invoice_amount += invoiceAmount;

    return acc;
  }, {
    voucher_count: 0,
    taxable_amount: 0,
    central_tax: 0,
    state_tax: 0,
    integrated_tax: 0,
    invoice_amount: 0
  });

  // Calculate total tax amount
  b2b_totals.tax_amount = b2b_totals.central_tax + b2b_totals.state_tax + b2b_totals.integrated_tax;

  const debit_credit_total = credit_debit_note.reduce((acc, value) => {
    // Ensure valid numeric values, if not, fallback to 0
    const taxableAmount = Number(value.amount) || 0;
    const centralTax = Number(value.CGST_amount) || 0;
    const stateTax = Number(value.SGST_amount) || 0;
    const integratedTax = Number(value.IGST_amount) || 0;
    const invoiceAmount = Number(value.net_amount) || 0;

    // Increment counts and sums
    acc.voucher_count += 1;
    acc.taxable_amount += taxableAmount;
    acc.central_tax += centralTax;
    acc.state_tax += stateTax;
    acc.integrated_tax += integratedTax;
    acc.invoice_amount += invoiceAmount;

    return acc;
  }, {
    voucher_count: 0,
    taxable_amount: 0,
    central_tax: 0,
    state_tax: 0,
    integrated_tax: 0,
    invoice_amount: 0
  });

  // Calculate total tax amount
  debit_credit_total.tax_amount = debit_credit_total.central_tax + debit_credit_total.state_tax + debit_credit_total.integrated_tax;

  res.status(200).json(new ApiResponse(200, {
    b2b_totals,
    debit_credit_totals: debit_credit_total,
    b2b_invoice: valid_b2b_bills,
    skip_b2b_bills,
    credit_debit_note,
  }, "Account sale report created successfully"));
})

const gstr1ReportGetConfirmBill = catchAsync(async(req, res) => {
  const company_id = req.query.company_id;
  const user_id = req.user.id;
  
  const {year, month} = req.query ; 

  if (!year || !month){
    return res.status(400).json(new ApiResponse(400, {}, "Please provide year and month"));
  }

  const confirmData = await models.sequelize.query(`
    SELECT COUNT(*) AS count, 'sale_bills' AS model
    FROM sale_bills
    WHERE company_id = :companyId AND YEAR(createdAt) = :year AND MONTH(createdAt) = :month AND deletedAt IS NULL
    UNION ALL
    SELECT COUNT(*) AS count, 'beam_sale_bill' AS model
    FROM beam_sale_bill
    WHERE company_id = :companyId AND YEAR(bill_date) = :year AND MONTH(bill_date) = :month AND deletedAt IS NULL
    UNION ALL
    SELECT COUNT(*) AS count, 'yarn_sale_bills' AS model
    FROM yarn_sale_bills
    WHERE company_id = :companyId AND YEAR(bill_date) = :year AND MONTH(bill_date) = :month AND deletedAt IS NULL
    UNION ALL
    SELECT COUNT(*) AS count, 'conformation_count' AS model
    FROM confirm_gst_for_particular_month
    WHERE company_id = :companyId AND  \`month\` LIKE '%${month}-${year}%' AND \`type\` = 'gstr1'
`, {
    type: models.sequelize.QueryTypes.SELECT,
    replacements: {
        companyId: company_id,
        year: year,
        month: month,
        monthYear: `${month}-${year}` // Combine month and year for the last query
    },
    raw: true,
});

  res.status(200).json(new ApiResponse(200, confirmData, "GST Confirm data"))
})

const gstr2ReportGetConfirmBill = catchAsync(async(req, res) => {
  const company_id = req.query.company_id;
  const user_id = req.user.id;
  
  const {year, month} = req.query ; 

  if (!year || !month){
    return res.status(400).json(new ApiResponse(400, {}, "Please provide year and month"));
  }

  const confirmData = await models.sequelize.query(`
    SELECT COUNT(*) AS count, 'purchase_taka_bills' AS model 
    FROM purchase_taka_bills 
    WHERE company_id = :companyId AND YEAR(bill_date) = :year AND MONTH(bill_date) = :month AND deletedAt IS NULL
    UNION ALL
    SELECT COUNT(*) AS count, 'yarn_bills' AS model 
    FROM yarn_bills 
    WHERE company_id = :companyId AND YEAR(bill_date) = :year AND MONTH(bill_date) = :month AND deletedAt IS NULL
    UNION ALL
    SELECT COUNT(*) AS count, 'receive_size_beam_bill' AS model 
    FROM receive_size_beam_bill 
    WHERE company_id = :companyId AND YEAR(createdAt) = :year AND MONTH(createdAt) = :month AND deletedAt IS NULL
    UNION ALL
    SELECT COUNT(*) AS count, 'job_taka_bills' AS model 
    FROM job_taka_bills 
    WHERE company_id = :companyId AND YEAR(bill_date) = :year AND MONTH(bill_date) = :month AND deletedAt IS NULL
    UNION ALL
    SELECT COUNT(*) AS count, 'job_rework_bill' AS model 
    FROM job_rework_bill 
    WHERE company_id = :companyId AND YEAR(bill_date) = :year AND MONTH(bill_date) = :month AND deletedAt IS NULL
    UNION ALL
    SELECT COUNT(*) AS count, 'conformation_count' AS model
    FROM confirm_gst_for_particular_month
    WHERE company_id = :companyId AND  \`month\` LIKE '%${month}-${year}%' AND \`type\` = 'gstr2'
    `, {
    type: models.sequelize.QueryTypes.SELECT,
    replacements: {
        companyId: company_id,
        year: year,
        month: month,
    },
    raw: true,
  });

  res.status(200).json(new ApiResponse(200, confirmData, "GST Confirm data"))
})

const gstConfirmReportForGSTR1 = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  const user_id = req.user.id;

  const schema = Joi.object({
    month: Joi.string().required(),
    metadata: Joi.string().required(),
  });

  const { value, error } = schema.validate(req.body);

  if (error) {
    throw new ApiError(400, error.message);
  }

  await models.confirm_gst_for_particular_month.create({
    company_id,
    created_by: user_id,
    ...value, 
    type: "gstr1"
  })
  res.status(200).json(new ApiResponse(200, null, "Gst confirmed successfully"));
})

const gstConfirmReportForGSTR2 = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  const user_id = req.user.id;

  const schema = Joi.object({
    month: Joi.string().required(),
    metadata: Joi.string().required(),
  });

  const { value, error } = schema.validate(req.body);

  if (error) {
    throw new ApiError(400, error.message);
  }

  await models.confirm_gst_for_particular_month.create({
    company_id,
    created_by: user_id,
    ...value, 
    type: "gstr2"
  })

  res.status(200).json(new ApiResponse(200, null, "Gst confirmed successfully"));
})

const gstr2Report = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const from = req.query.from;
  const to = req.query.to;

  if (!from || !to) {
    return res.status(200).json(new ApiResponse(200, null, "pass month data"));
  }

  let query = {
    where: {
      company_id,
      createdAt: createDateRange(from, to)
    }
  }

  // Yarn bills
  let yarn_bills = await models.yarn_bills.findAll({
    attributes: {
      include: [
        [sequelize.literal("'yarn_bills'"), 'model']
      ]
    },
    include: [
      {
        model: models.yarn_bill_detail
      }, {
        model: models.supplier,
        as: "supplier_company",
        include: [{
          model: models.users
        }]
      }
    ],
    ...query
  })

  yarn_bills = yarn_bills.map(bill => ({
    ...bill.dataValues,
    supplier: bill.supplier_company,
  }));

  // Received size beam bill 
  const receive_size_beam_bills = await models.receive_size_beam_bill.findAll({
    attributes: {
      include: [
        [sequelize.literal("'receive_size_beam_bill'"), 'model']
      ]
    },
    include: [{
      model: models.supplier,
      include: [{
        model: models.users
      }]
    }],
    ...query
  })

  // Purchase taka bills
  const purchase_taka_bills = await models.purchase_taka_bills.findAll({
    attributes: {
      include: [
        [sequelize.literal("'purchase_taka_bills'"), 'model']
      ]
    },
    include: [{
      model: models.purchase_taka_challan,
      include: [{
        model: models.supplier,
        include: [{
          model: models.users
        }]
      }]
    }],
    ...query
  })

  // General purchase bills
  const general_purchase_entries = await models.general_purchase_entries.findAll({
    attributes: {
      include: [
        [sequelize.literal("'general_purchase_entries'"), 'model']
      ]
    },
    include: [{
      model: models.supplier,
      include: [{
        model: models.users
      }]
    }],
    ...query
  })

  // Job taka bills
  const job_taka_bills = await models.job_taka_bills.findAll({
    attributes: {
      include: [
        [sequelize.literal("'job_taka_bills'"), 'model']
      ]
    },
    include: [{
      model: models.job_taka_challan,
      include: [{
        model: models.supplier,
        include: [{
          model: models.users
        }]
      }]
    }],
    ...query
  })

  // Job rework bills
  const rework_bills = await models.job_rework_bill.findAll({
    attributes: {
      include: [
        [sequelize.literal("'job_rework_bill'"), 'model']
      ]
    },
    include: [{
      model: models.job_rework_challan,
      include: [{
        model: models.supplier,
        include: [{
          model: models.users
        }]
      }]
    }]
  })


  let b2b_invoice = [
    ...receive_size_beam_bills,
    ...purchase_taka_bills,
    ...job_taka_bills,
    ...general_purchase_entries,
    ...rework_bills
  ]

  if (!b2b_invoice.length) {
    b2b_invoice = []
  }

  let skipp_b2b_bills = b2b_invoice.filter(bill => {
    return Number(bill.CGST_value) === 0 &&
      Number(bill.IGST_value) === 0 &&
      Number(bill.SGST_value) === 0
  })

  b2b_invoice = b2b_invoice.filter(bill => {
    return !(Number(bill.CGST_value) === 0 &&
      Number(bill.IGST_value) === 0 &&
      Number(bill.SGST_value) === 0)
  })

  const b2b_totals = b2b_invoice.reduce((acc, value) => {
    acc.voucher_count += 1;
    acc.taxable_amount += +value.amount;
    acc.central_tax += +value.CGST_amount;
    acc.state_tax += +value.SGST_amount;
    acc.integrated_tax += +value.IGST_amount;
    acc.invoice_amount += +value.net_amount;
    return acc;
  }, {
    voucher_count: 0,
    taxable_amount: 0,
    central_tax: 0,
    state_tax: 0,
    integrated_tax: 0,
    invoice_amount: 0
  });

  yarn_bills.forEach((value) => {
    b2b_totals.voucher_count += 1
    value.yarn_bill_details.forEach((yarn_bill_detail) => {
      b2b_totals.taxable_amount += +yarn_bill_detail.quantity_amount
    })
    b2b_totals.central_tax += +value.CGST_amount
    b2b_totals.state_tax += +value.SGST_amount
    b2b_totals.integrated_tax += +value.IGST_amount
    b2b_totals.invoice_amount += +value.net_amount
  })

  b2b_totals.tax_amount = (+b2b_totals.central_tax) + (+b2b_totals.state_tax) + (+b2b_totals.integrated_tax);

  b2b_invoice = [...b2b_invoice, ...yarn_bills]

  // do general purchase entry separe "general_purchase_entries"
  // todo : general purchase entry not added into report yet

  // credit debit note
  // get credit note ids whos credit note detail type is purchse or job
  //  const credit_note_ids = await models.credit_note_details.findAll({
  //   attributes: ['credit_note_id'],
  //   where : {
  //     model : {
  //       [Op.in] : ['purchase_taka_bills', 'job_taka_bills']
  //     }
  //   }
  //  })

  //  const ids = credit_note_ids.map(credit_note_id => credit_note_id.credit_note_id)

  const credit_notes = await models.credit_notes.findAll({
    attributes: {
      include: [[sequelize.literal("'credit_notes'"), "model"]],
    },
    include: [
      {
        model: models.credit_note_details,
        where: {
          model: [
            'purchase_taka_bills',
            'job_taka_bills',
            'job_rework_bill',
            'general_purchase_entries',
            'receive_size_beam_bill',
            'yarn_bills',
          ]
        }
      },
      {
        model: models.supplier,
        include: [{
          model: models.users
        }]
      }, {
        model: models.parties,
        include: [{
          model: models.users
        }]
      }],
    where: {
      company_id,
      createdAt: createDateRange(from, to),
    },
  });

  // hsn wise report
  const debit_notes = await models.debit_notes.findAll({
    attributes: {
      include: [
        [sequelize.literal("'debit_notes'"), 'model']
      ]
    },
    include: [
      {
        model: models.debit_note_details
      },
      {
        model: models.supplier,
        include: [{
          model: models.users
        }]
      }, {
        model: models.parties,
        include: [{
          model: models.users
        }]
      }],
    where: {
      company_id,
      createdAt: createDateRange(from, to)
    }
  })

  let credit_debit_note = [
    ...credit_notes,
    ...debit_notes
  ]

  if (!credit_debit_note.length) {
    credit_debit_note = []
  }

  const debit_credit_total = credit_debit_note.reduce((acc, value) => {
    acc.voucher_count += 1;
    acc.taxable_amount += +value.amount;
    acc.central_tax += +value.CGST_amount;
    acc.state_tax += +value.SGST_amount;
    acc.integrated_tax += +value.IGST_amount;
    acc.invoice_amount += +value.net_amount;
    return acc;
  }, {
    voucher_count: 0,
    taxable_amount: 0,
    central_tax: 0,
    state_tax: 0,
    integrated_tax: 0,
    invoice_amount: 0
  })

  debit_credit_total.tax_amount = (+debit_credit_total.central_tax) + (+debit_credit_total.state_tax) + (+debit_credit_total.integrated_tax);


  // list of purhcass challan that are note receviced bill yet on given time renage 
  const purchase_challans = await models.purchase_taka_challan.findAll({
    attributes: ['challan_no', 'id', [sequelize.literal("'purchase_taka_challan'"), 'model']],
    where: {
      company_id,
      bill_status: "not_received",
      createdAt: createDateRange(from, to)
    },
    include: [{
      model: models.supplier,
      include: [{
        model: models.users
      }]
    }]
  })

  // list of yarn challan that are not received bill yet on given time renage
  const yarn_challans = await models.yarn_receive_challans.findAll({
    attributes: ['challan_no', 'id', [sequelize.literal("'yarn_receive_challans'"), 'model']],
    where: {
      company_id,
      is_bill_created: 0,
      createdAt: createDateRange(from, to)
    }
  })

  res.status(200).json(new ApiResponse(200, {
    debit_credit_total,
    credit_debit_note,
    b2b_invoice,
    b2b_totals,
    purchase_challans,
    yarn_challans,
    skipp_b2b_bills
  }, "Account sale report created successfully"));
})

const gstr3BReportSaleSummary = catchAsync(async (req, res) => {
  const user_id = req.user.user_id
  const company_id = req.user.company_id

  let { from, to } = req.query

  if (!from || !to) {
    return res.status(400).json(new ApiResponse(400, {}, "Please provide from and to date"));
  }

  // ! Sales summary 
  // sale bills 
  const sales_bills = await models.sales_bills.findAll({
    attributes: {
      include: [
        [sequelize.literal("'sales_bills'"), 'model']
      ]
    },
    where: {
      company_id,
      createdAt: createDateRange(from, to)
    }
  })

  const sale_summary_gray_sale = sales_bills.reduce((acc, value) => {
    acc.voucher_count += 1;
    acc.taxable_amount += +value.amount;
    acc.central_tax += +value.CGST_value;
    acc.state_tax += +value.SGST_value;
    acc.integrated_tax += +value.IGST_value;
    acc.invoice_amount += +value.net_amount;
    return acc;
  })

  sale_summary_gray_sale.sales_bills = sales_bills

  // yarn sale bills

  const yarn_sale_bills = await models.yarn_sale_bills.findAll({
    attributes: {
      include: [
        [sequelize.literal("'yarn_sale_bills'"), 'model']
      ]
    },
    where: {
      company_id,
      createdAt: createDateRange(from, to)
    }
  })

  const sale_summary_yarn_sale = yarn_sale_bills.reduce((acc, value) => {
    acc.voucher_count += 1;
    acc.taxable_amount += +value.amount;
    acc.central_tax += +value.CGST_value;
    acc.state_tax += +value.SGST_value;
    acc.integrated_tax += +value.IGST_value;
    acc.invoice_amount += +value.net_amount;
    return acc;
  })

  sale_summary_yarn_sale.yarn_sale_bills = yarn_sale_bills

  // late payment credit/debit note

  const credit_notes = await models.credit_notes.findAll({
    attributes: {
      include: [
        [sequelize.literal("'credit_notes'"), 'model']
      ]
    },
    where: {
      credit_note_type: "sale",
      company_id,
      createdAt: createDateRange(from, to)
    }
  })

  const debit_notes = await models.debit_notes.findAll({
    attributes: {
      include: [
        [sequelize.literal("'debit_notes'"), 'model']
      ]
    },
    where: {
      company_id,
      createdAt: createDateRange(from, to)
    }
  })

  let credit_debit_note = [
    ...credit_notes,
    ...debit_notes
  ]

  if (!credit_debit_note.length) {
    credit_debit_note = []
  }

  const debit_credit_total = credit_debit_note.reduce((acc, value) => {
    acc.voucher_count += 1;
    acc.taxable_amount += +value.amount;
    acc.central_tax += +value.CGST_value;
    acc.state_tax += +value.SGST_value;
    acc.integrated_tax += +value.IGST_value;
    acc.invoice_amount += +value.net_amount;
    return acc;
  }, {
    voucher_count: 0,
    taxable_amount: 0,
    central_tax: 0,
    state_tax: 0,
    integrated_tax: 0,
    invoice_amount: 0
  })

  debit_credit_total.credit_debit_note = credit_debit_note

  res.status(200).json(new ApiResponse(200, {
    sale_summary_gray_sale,
    sale_summary_yarn_sale,
    debit_credit_total
  }, "Account sale report created successfully"));
})

const gstr3BReportSaleReturnSummary = catchAsync(async (req, res) => {
  const user_id = req.user.user_id
  const company_id = req.user.company_id

  let { from, to } = req.query

  if (!from || !to) {
    return res.status(400).json(new ApiResponse(400, {}, "Please provide from and to date"));
  }

  //!sales retrun summary 
  // credit notes exclude other 

  // credit notes include other debit notes

  // debit notes of yarn sales 

  // debit notes of all type of discount type 

  // debit/credit notes of all type 

  return res.status(200).json(new ApiResponse(200, {}, "Account sale return report created successfully"));
})


const gstr3BReportPurchaseSummary = catchAsync(async (req, res) => {
  const user_id = req.user.user_id
  const company_id = req.user.company_id

  let { from, to } = req.query

  if (!from || !to) {
    return res.status(400).json(new ApiResponse(400, {}, "Please provide from and to date"));
  }


  const yarn_bills = models.yarn_bills.findAll({
    attributes: {
      include: [
        [sequelize.literal("'yarn_bills'"), 'model']
      ]
    },
    where: {
      company_id,
      createdAt: createDateRange(from, to)
    },
    include: [
      {
        model: models.yarn_bill_detail
      }
    ]
  })

  const yarn_bill_total = {}

  yarn_bills.forEach((value) => {
    yarn_bill_total.voucher_count += 1
    value.yarn_bill_details.forEach((yarn_bill_detail) => {
      yarn_bill_total.taxable_amount += +yarn_bill_detail.quantity_amount
    })
    yarn_bill_total.central_tax += +value.CGST_value
    yarn_bill_total.state_tax += +value.SGST_value
    yarn_bill_total.integrated_tax += +value.IGST_value
    yarn_bill_total.invoice_amount += +value.net_amount
  })

  yarn_bill_total.tax_amount = (+yarn_bill_total.central_tax) + (+yarn_bill_total.state_tax) + (+yarn_bill_total.integrated_tax);


  const receive_size_beam_bills = models.receive_size_beam_bills.findAll({
    attributes: {
      include: [
        [sequelize.literal("'receive_size_beam_bills'"), 'model']
      ]
    },
    where: {
      company_id,
      createdAt: createDateRange(from, to)
    }
  })

  const size_beam_totals = receive_size_beam_bills.reduce((acc, value) => {
    acc.voucher_count += 1
    acc.taxable_amount += +value.amount
    acc.central_tax += +value.CGST_value
    acc.state_tax += +value.SGST_value
    acc.integrated_tax += +value.IGST_value
    acc.invoice_amount += +value.net_amount
    return acc
  }, {
    voucher_count: 0,
    taxable_amount: 0,
    central_tax: 0,
    state_tax: 0,
    integrated_tax: 0,
    invoice_amount: 0
  })

  size_beam_totals.tax_amount = (+size_beam_totals.central_tax) + (+size_beam_totals.state_tax) + (+size_beam_totals.integrated_tax);


  const purchase_taka_bills = models.purchase_taka_bills.findAll({
    attributes: {
      include: [
        [sequelize.literal("'purchase_taka_bills'"), 'model']
      ]
    },
    where: {
      company_id,
      createdAt: createDateRange(from, to)
    }
  })

  const purchase_taka_total = purchase_taka_bills.reduce((acc, value) => {
    acc.voucher_count += 1
    acc.taxable_amount += +value.amount
    acc.central_tax += +value.CGST_value
    acc.state_tax += +value.SGST_value
    acc.integrated_tax += +value.IGST_value
    acc.invoice_amount += +value.net_amount
    return acc
  }, {
    voucher_count: 0,
    taxable_amount: 0,
    central_tax: 0,
    state_tax: 0,
    integrated_tax: 0,
    invoice_amount: 0
  })

  purchase_taka_total.tax_amount = (+purchase_taka_total.central_tax) + (+purchase_taka_total.state_tax) + (+purchase_taka_total.integrated_tax);


  const job_taka_bills = await models.job_taka_bills.findAll({
    attributes: {
      include: [
        [sequelize.literal("'job_taka_bills'"), 'model']
      ]
    },
    where: {
      company_id,
      createdAt: createDateRange(from, to)
    }
  })

  const job_taka_total = job_taka_bills.reduce((acc, value) => {
    acc.voucher_count += 1
    acc.taxable_amount += +value.amount
    acc.central_tax += +value.CGST_value
    acc.state_tax += +value.SGST_value
    acc.integrated_tax += +value.IGST_value
    acc.invoice_amount += +value.net_amount
    return acc
  }, {
    voucher_count: 0,
    taxable_amount: 0,
    central_tax: 0,
    state_tax: 0,
    integrated_tax: 0,
    invoice_amount: 0
  })

  job_taka_total.tax_amount = (+job_taka_total.central_tax) + (+job_taka_total.state_tax) + (+job_taka_total.integrated_tax);


  const general_purchase_entries = models.general_purchase_entries.findAll({
    attributes: {
      include: [
        [sequelize.literal("'general_purchase_entries'"), 'model']
      ]
    },
    include: [
      {
        model: models.general_purchase_entry_detail
      }
    ]
  })


  const general_purchase_entry_total = general_purchase_entries.reduce((acc, value) => {
    acc.voucher_count += 1
    acc.taxable_amount += +value.main_total
    acc.central_tax += +value.cgst_payable
    acc.state_tax += +value.sgst_payable
    acc.integrated_tax += +value.igst_payable || 0
    acc.invoice_amount += +value.grand_total
    return acc
  }, {
    voucher_count: 0,
    taxable_amount: 0,
    central_tax: 0,
    state_tax: 0,
    integrated_tax: 0,
    invoice_amount: 0
  })

  general_purchase_entry_total.tax_amount = (+general_purchase_entry_total.central_tax) + (+general_purchase_entry_total.state_tax) + (+general_purchase_entry_total.integrated_tax);



  // todo late payment in credit note 

  // todo late payment in debit note


  return res.status(200).json(new ApiResponse(200, {
    size_beam_totals,
    purchase_taka_total,
    job_taka_total,
    general_purchase_entry_total,
    yarn_bills,
    general_purchase_entries,
    job_taka_bills,
    purchase_taka_bills,
    receive_size_beam_bills
  }, "Account purchase report created successfully"));
})

const gstr3BReportPurchaseReturnSummary = catchAsync(async (req, res) => {
  const user_id = req.user.user_id
  const company_id = req.user.company_id

  let { from, to } = req.query

  if (!from || !to) {
    return res.status(400).json(new ApiResponse(400, {}, "Please provide from and to date"));
  }

  return res.status(200).json(new ApiResponse(200, {}, "Account purchase return report created successfully"));
})


const createLiveStockOpeningReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id

  const companyOpeningStockSchema = Joi.array().items(
    Joi.object({
      particular_name: Joi.string().required(),
      amount: Joi.number().required(),
      createdAt: Joi.date().required(),
    })
  )

  const { error, value } = companyOpeningStockSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error.message);
  }


  await models.company_opening_stock.destroy({
    where: {
      company_id
    }
  })

  await models.company_opening_stock.bulkCreate(value.map((item) => ({ ...item, created_by: user_id, company_id })));

  res.status(200).json(new ApiResponse(200, {}, "Account purchase report created successfully"));
})

const getLiveStockOpeningReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id
  const date = req.query.date

  if (!date) {
    return res.status(400).json(new ApiResponse(400, {}, "Please provide date"));
  }

  const stockOpeningReport = await models.company_opening_stock.findAll({
    where: {
      company_id,
      createdAt: {
        [Op.eq]: date
      }
    }
  })

  res.status(200).json(new ApiResponse(200, { stockOpeningReport }, "Account purchase report created successfully"));
})

const createLiveStockCurrentReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id

  const companyOpeningStockSchema = Joi.array().items(
    Joi.object({
      particular_name: Joi.string().required(),
      amount: Joi.number().required(),
      meters: Joi.number().required(),
      createdAt: Joi.date().required(),
    })
  )

  const { error, value } = companyOpeningStockSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error.message);
  }


  await models.company_current_stock.destroy({
    where: {
      company_id,
      createdAt: {
        [Op.eq]: value[0].createdAt.date
      }
    }
  })

  await models.company_current_stock.bulkCreate(value.map((item) => ({ ...item, created_by: user_id, company_id })));

  res.status(200).json(new ApiResponse(200, {}, "Account purchase report created successfully"));
})

const getLiveStockCurrentReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id
  const date = req.query.date

  if (!date) {
    return res.status(400).json(new ApiResponse(400, {}, "Please provide date"));
  }

  const stockOpeningReport = await models.company_current_stock.findAll({
    where: {
      company_id,
      createdAt: {
        [Op.eq]: date
      }
    }
  })

  res.status(200).json(new ApiResponse(200, { stockOpeningReport }, "Account purchase report created successfully"));
})

const accountPurchaseReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id
  const date = req.query.date
  const { from, to } = req.query
  // if(!date){
  //   return res.status(400).json(new ApiResponse(400, {}, "Please provide date"));
  // }


  // todo : fetch all yarn company denier wise 
  // loop over the yarn company 
  // fetch yarn_bills and sum the amount of yarn_bills
  // fetch yarn return of that company

  let yarnReports = []


  const debitnoteForYarnReturn = await models.debit_notes.findAll({
    where: {
      company_id,
      createdAt: createDateRange(from, to),
      debit_note_type: "yarn_return"
    }
  })



  const yarnReturnReports = debitnoteForYarnReturn.reduce((acc, value) => {
    acc.total_meter += Number(value.total_meter)
    acc.total_amount += Number(value.net_amount)
    return acc
  }, {
    total_meter: 0,
    total_amount: 0
  })

  const yarn_companies = await models.yarn_stock_company.findAll({
    where: { company_id }
  })

  if (yarn_companies.length) {
    for (let yarnCompany of yarn_companies) {
      const yarnBills = await models.yarn_bills.findAll({
        where: {
          company_id,
          yarn_stock_company_id: yarnCompany.id,
        },
        include: [
          {
            model: models.yarn_bill_detail,
          },
        ],
      });

      let yarnBillTotal = {
        ...yarnCompany.dataValues,
        total_bills: 0,
        amount: 0,
        meters: 0
      };

      if (yarnBills.length) {
        yarnBills.forEach((yarnBill) => {
          yarnBillTotal.meters += Number(yarnBill.receive_quantity);
          yarnBillTotal.amount += Number(yarnBill.net_amount);
          yarnBillTotal.total_bills += 1;
        });

        yarnBillTotal.avg_rate = Number(
          yarnBillTotal.amount / yarnBillTotal.meters
        );
      }
      yarnReports.push(yarnBillTotal);

      const yarnReturn = await models.yarn_challan_return.findAll({
        where: {
          company_id,
          createdAt: createDateRange(from, to)
        },
        include: [
          {
            model: models.yarn_receive_challans,
            where: {
              yarn_stock_company_id: yarnCompany.id
            },
            required: true
          }
        ]
      })


      if (yarnReturn.length) {
        yarnReturn.forEach((yarnReturnItem) => {
          yarnReturnReports.amount += Number(yarnBillTotal.avg_rate * yarnReturnItem.return_quantity)
          yarnReturnReports.meters += Number(yarnReturnItem.return_quantity)
        })
      }
    }
  }


  // todo : fetch all quality of this company
  const yarnQualities = await models.inhouse_quality.findAll({ where: { company_id } })


  let purchase_report = []
  let job_report = []
  for (const quality of yarnQualities) {
    let purchaseTotal = {
      ...quality.dataValues,
      total_bills: 0,
      amount: 0,
      meters: 0,
      avg_rate: 0
    }

    const purchaseBills = await models.purchase_taka_bills.findAll({
      where: {
        company_id,
        createdAt: createDateRange(from, to)
      },
      include: [
        {
          model: models.purchase_taka_challan,
          required: true,
          where: {
            quality_id: quality.id
          }
        }
      ]
    })

    if (purchaseBills.length) {
      purchaseBills.forEach((purchaseBill) => {
        purchaseTotal.meters += Number(purchaseBill?.purchase_taka_challan?.total_meter);
        purchaseTotal.amount += Number(purchaseBill.net_amount);
        purchaseTotal.total_bills += 1;
      })
      purchaseTotal.avg_rate = Number(purchaseTotal.amount / purchaseTotal.meters)
    }

    let jobTotal = {
      ...quality.dataValues,
      total_bills: 0,
      amount: 0,
      meters: 0
    }


    let jobBills = await models.job_taka_bills.findAll({
      where: {
        company_id,
        createdAt: createDateRange(from, to)
      },
      include: [
        {
          model: models.job_taka_challan,
          required: true,
          where: {
            quality_id: quality.id
          }
        }
      ]
    })

    if (jobBills.length) {
      jobBills.forEach((jobBill) => {
        jobTotal.meters += Number(jobBill?.job_taka_challan?.total_meter);
        jobTotal.amount += Number(jobBill.net_amount);
        jobTotal.total_bills += 1;
      })
      jobTotal.avg_rate = Number(jobTotal.amount / jobTotal.meters)
    }

    purchase_report.push(purchaseTotal)
    job_report.push(jobTotal)
  }
  // two kind of report we have to generate per quality 

  // loop over the quality first 

  // in the loop 

  // fetch : job taka  

  // fetch : purchase taka
  // return purchases taka


  const debitnoteForPurchaseReturn = await models.debit_notes.findAll({
    where: {
      company_id,
      // createdAt : createDateRange(from, to),
      debit_note_type: "purchase_return"
    }
  })



  const purchaseReturnReport = debitnoteForPurchaseReturn.reduce((acc, value) => {
    acc.total_meter += Number(value.total_meter)
    acc.total_amount += Number(value.net_amount)
    return acc
  }, {
    total_meter: 0,
    total_amount: 0
  })

  return res.status(200).json(new ApiResponse(200, { yarnReports, yarnReturnReports, purchase_report, job_report, purchaseReturnReport }, "Account purchase report created successfully"));
});


const debiterSundryReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id
  const broker_id = req.query.broker_id

  const { from_date, to_date } = req.query

  const brokerCondition = {}

  if (broker_id) {
    brokerCondition.id = broker_id
  }

  const suppliers = await models.users.findAll({
    where: {
      company_id,
      role_id: 5
    },
    include: [
      {
        model: models.supplier,
        required: true,
        include: [{
          model: models.users,
          where: brokerCondition,
          required: broker_id ? true : false,
          as: "broker"
        }]
      }
    ]
  })

  const partyCondition = {
    company_id,
    role_id: 4
  }
  if (broker_id) {
    const partyBroker = await models.party_broker.findAll({
      where: {
        broker_id
      }
    })

    partyCondition.id = {
      [Op.in]: partyBroker.map(party => party.party_id)
    }

  }

  const parties = await models.users.findAll({
    where: partyCondition,
    include: [{
      model: models.parties,
      required: true
    }]
  })


  const bills = await models.sequelize.query(`
    SELECT 
sc.party_id AS party_id, 
null AS supplier_id, 
sb.id AS bill_id, 
'sale_bills' AS model, 
sb.invoice_no AS bill_no, 
sb.createdAt, 
sb.total_taka AS taka, 
sb.total_meter AS meter, 
sb.amount, 
sb.due_days,
sb.is_paid,
sb.paid_amount,
sb.interest_paid_date,
sb.interest_amount,
bp.part_payment AS part_payment,
bp.tds AS bp_tds,
bp.less_percentage AS less_percentage,
bp.plus_percentage AS plus_percentage,
sb.net_amount
FROM sale_bills sb
JOIN sale_challans sc ON sc.id = sb.sale_challan_id 
LEFT JOIN bill_payments bp ON sb.id = bp.bill_id
  AND bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = sb.id AND deletedAt IS NULL
      AND model = 'sale_bills'
  )
WHERE sb.company_id = ${company_id} AND sb.deletedAt IS NULL AND sb.createdAt BETWEEN '${from_date}' AND '${to_date}'
AND (sb.is_paid = 0 OR sb.interest_paid_date IS NULL)

UNION

SELECT 
bsb.party_id AS party_id, 
NULL AS supplier_id, 
bsb.id AS bill_id, 
'job_gray_sale_bill' AS model, 
bsb.invoice_no AS bill_no, 
bsb.createdAt, 
bsb.total_taka AS taka, 
bsb.total_meter AS meter, 
bsb.amount, 
bsb.due_days AS due_days,
bsb.is_paid,
bsb.paid_amount,
bsb.interest_paid_date,
bsb.interest_amount,
bp.part_payment AS part_payment,
bp.tds AS bp_tds,
bp.less_percentage AS less_percentage,
bp.plus_percentage AS plus_percentage,
bsb.net_amount
FROM job_gray_sale_bill bsb
LEFT JOIN bill_payments bp ON bsb.id = bp.bill_id
  AND bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = bsb.id AND deletedAt IS NULL
      AND model = 'job_gray_sale_bill'
  )
WHERE bsb.company_id = ${company_id} AND bsb.deletedAt IS NULL AND bsb.createdAt BETWEEN '${from_date}' AND '${to_date}'
AND (bsb.is_paid = 0 OR bsb.interest_paid_date IS NULL)

UNION 

SELECT 
NULL AS party_id, 
jw.supplier_id AS supplier_id, 
bsb.id AS bill_id, 
'job_work_bills' AS model, 
bsb.invoice_no AS bill_no, 
bsb.createdAt, 
NULL AS taka, 
NUll AS meter, 
bsb.amount, 
bsb.due_date AS due_days,
bsb.is_paid,
bsb.paid_amount,
bsb.interest_paid_date,
bsb.interest_amount,
bp.part_payment AS part_payment,
bp.tds AS bp_tds,
bp.less_percentage AS less_percentage,
bp.plus_percentage AS plus_percentage,
bsb.net_amount
FROM job_work_bills bsb
JOIN job_works jw ON jw.id=bsb.job_work_id
LEFT JOIN bill_payments bp ON bsb.id = bp.bill_id
  AND bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = bsb.id AND deletedAt IS NULL
      AND model = 'job_work_bills'
)
WHERE bsb.company_id = ${company_id} AND bsb.deletedAt IS NULL AND bsb.createdAt BETWEEN '${from_date}' AND '${to_date}'
AND (bsb.is_paid = 0 OR bsb.interest_paid_date IS NULL)

UNION

SELECT 
NULL AS party_id, 
ys.supplier_id, 
ysb.id AS bill_id, 
'yarn_sale_bills' AS model, 
ysb.invoice_no AS bill_no, 
ysb.createdAt, 
ys.cartoon AS taka, 
ys.kg AS meter, 
ysb.amount, 
ysb.due_date AS due_days,
ysb.is_paid,
ysb.paid_amount,
ysb.interest_paid_date,
ysb.interest_amount,
bp.part_payment AS part_payment,
bp.tds AS bp_tds,
bp.less_percentage AS less_percentage,
bp.plus_percentage AS plus_percentage,
ysb.net_amount
FROM yarn_sale_bills ysb
JOIN yarn_sales ys ON ysb.yarn_sale_id = ys.id
LEFT JOIN bill_payments bp ON ysb.id = bp.bill_id
  AND bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = ysb.id AND deletedAt IS NULL
      AND model = 'yarn_sale_bills'
  )
WHERE ysb.company_id = ${company_id} AND ysb.deletedAt IS NULL AND ysb.createdAt BETWEEN '${from_date}' AND '${to_date}'
AND (ysb.is_paid = 0 OR ysb.interest_paid_date IS NULL)

UNION


SELECT 
NULL AS party_id, 
bs.supplier_id, 
bsb.id AS bill_id, 
'beam_sale_bill' AS model, 
bsb.invoice_no AS bill_no, 
bsb.createdAt, 
COUNT(bsd.id) AS taka, 
bs.total_meter AS meter, 
bsb.amount, 
bsb.due_date AS due_days,
bsb.is_paid,
bsb.paid_amount,
bsb.interest_paid_date,
bsb.interest_amount,
bp.part_payment AS part_payment,
bp.tds AS bp_tds,
bp.less_percentage AS less_percentage,
bp.plus_percentage AS plus_percentage,
bsb.net_amount
FROM beam_sale_bill bsb
JOIN beam_sale bs ON bsb.beam_sale_id = bs.id
LEFT JOIN beam_sale_detail bsd ON bsd.beam_sale_id = bs.id
LEFT JOIN bill_payments bp ON bsb.id = bp.bill_id
  AND bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = bsb.id AND deletedAt IS NULL
      AND model = 'beam_sale_bill'
  )
WHERE bsb.company_id = ${company_id} AND bsb.deletedAt IS NULL AND bsb.createdAt BETWEEN '${from_date}' AND '${to_date}'
AND (bsb.is_paid = 0 OR bsb.interest_paid_date IS NULL)
GROUP BY 
    bsb.id, 
    bs.supplier_id, 
    bsb.invoice_no, 
    bsb.createdAt, 
    bs.total_meter, 
    bsb.amount, 
    bsb.due_date, 
    bsb.is_paid, 
    bsb.paid_amount, 
    bsb.interest_paid_date, 
    bsb.interest_amount, 
    bp.part_payment, 
    bp.tds, 
    bp.less_percentage, 
    bp.plus_percentage, 
    bsb.net_amount

UNION

SELECT 
bs.party_id AS party_id, 
bs.supplier_id, 
bs.id AS bill_id, 
'credit_notes' AS model, 
bs.credit_note_number AS bill_no, 
bsb.createdAt, 
bs.total_taka AS taka, 
bs.total_meter AS meter, 
bsb.amount, 
NULL AS due_days,
bs.is_paid,
null AS paid_amount,
1 AS interest_paid_date,
null AS interest_amount,
bp.part_payment AS part_payment,
bp.tds AS bp_tds,
bp.less_percentage AS less_percentage,
bp.plus_percentage AS plus_percentage,
bs.net_amount
FROM credit_notes bs
JOIN credit_note_details bsb ON bsb.credit_note_id = bs.id
LEFT JOIN bill_payments bp ON bs.id = bp.bill_id
  AND bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = bs.id AND deletedAt IS NULL
      AND model = 'credit_notes'
  )
WHERE bs.company_id = ${company_id} AND bsb.deletedAt IS NULL AND bs.createdAt BETWEEN '${from_date}' AND '${to_date}'
AND bs.is_paid = 0 AND (bs.credit_note_type = "other" AND bsb.model in ("sale_bills", "job_work_bills", "beam_sale_bill", "yarn_sale_bills", "job_gray_sale_bill"))

UNION

SELECT 
bs.party_id AS party_id, 
bs.supplier_id, 
bs.id AS bill_id, 
'debit_notes' AS model, 
bs.debit_note_number AS bill_no, 
bsb.createdAt, 
bs.total_taka AS taka, 
bs.total_meter AS meter, 
bsb.amount, 
NULL AS due_days,
bs.is_paid,
bs.paid_amount,
1 AS interest_paid_date,
NULL AS interest_amount,
bp.part_payment AS part_payment,
bp.tds AS bp_tds,
bp.less_percentage AS less_percentage,
bp.plus_percentage AS plus_percentage,
bs.net_amount
FROM debit_notes bs
JOIN debit_note_details bsb ON bsb.debit_note_id = bs.id
LEFT JOIN bill_payments bp ON bs.id = bp.bill_id
   AND bp.createdAt = (
      SELECT MAX(createdAt)
      FROM bill_payments
      WHERE bill_id = bs.id AND deletedAt IS NULL
      AND model = 'debit_notes'
   )
WHERE bs.company_id = ${company_id} AND bsb.deletedAt IS NULL AND bs.createdAt BETWEEN '${from_date}' AND '${to_date}'
AND bs.is_paid = 0 AND (bs.debit_note_type = "other" AND  bsb.model in ("sale_bills", "job_work_bills", "beam_sale_bill", "yarn_sale_bills", "job_gray_sale_bill"));
`, {
    type: models.sequelize.QueryTypes.SELECT
  })


  let reports = []
  for (const supplier of suppliers) {

    let supplierReport = {
      ...supplier.dataValues
    }

    supplierReport.bills = []
    for (const bill of bills) {
      if (bill.supplier_id == supplier.id) {
        
        const credit_notes = await models.credit_notes.findAll({
          where: {
            company_id
          },
          include: [
            {
              model: models.credit_note_details,
              where: {
                model: bill.model,
                bill_id: bill.bill_id
              },
              required: true
            }
          ]
        })

        const credit_notes_return = await models.credit_notes.findAll({
          where: {
            company_id, 
            bill_id: bill.bill_id,
            model: bill.model
          },
          include: [
            {
              model: models.credit_note_details,
            }
          ]
        })

        const debit_notes = await models.debit_notes.findAll({
          where: {
            company_id
          },
          include: [
            {
              model: models.debit_note_details,
              where: {
                model: bill.model,
                bill_id: bill.bill_id
              },
              required: true
            }
          ]
        })

        supplierReport.bills.push({ ...bill, credit_notes, debit_notes, credit_notes_return: credit_notes_return || [] })
      }
    }
    reports.push(supplierReport)
  }


  for (const party of parties) {
    let partyReport = {
      ...party.dataValues
    }

    partyReport.bills = []
    for (const bill of bills) {
      if (bill.party_id == party.id) {

        const credit_note = await models.credit_notes.findAll({
          where: {
            company_id
          },
          include: [
            {
              model: models.credit_note_details,
              where: {
                model: bill.model,
                bill_id: bill.bill_id
              },
              required: true
            }
          ]
        })

        const credit_notes_return = await models.credit_notes.findAll({
          where: {
            company_id, 
            bill_id: bill.bill_id,
            model: bill.model
          },
          include: [
            {
              model: models.credit_note_details,
            }
          ]
        })

        const debit_note = await models.debit_notes.findOne({
          where: {
            company_id
          },
          include: [
            {
              model: models.debit_note_details,
              where: {
                model: bill.model,
                bill_id: bill.bill_id
              },
              required: true
            }
          ]
        })

        // partyReport.bills.push({ ...bill, credit_note_amount, debit_note_id: debit_note?.id ?? null, debit_note_number: debit_note?.debit_note_number ?? null, credit_note_id: credit_note?.id ?? null })
        partyReport.bills.push({...bill, credit_notes :credit_note, debit_notes : debit_note, credit_notes_return: credit_notes_return || []})
      }
    }
    reports.push(partyReport)
  }

  res.status(200).json(new ApiResponse(200, reports, "Account purchase report created successfully"));
})

const debiterSundryInterestReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id

  const schema = Joi.object({
    interest_amount: Joi.number().precision(2).required(),
    interest_paid_date: Joi.date().required(),
    model: Joi.string().required(),
    bill_id: Joi.number().required(),
    party_id: Joi.number().optional().allow(null),
    supplier_id: Joi.number().optional().allow(null),
    bill_no: Joi.string().required()
  })

  const arraySchema = Joi.array().items(schema)

  const { error, value } = arraySchema.validate(req.body)

  if (error) {
    throw new ApiError(400, error.message)
  }
  const transaction = await models.sequelize.transaction();

  for (let value of req.body) {
    await models[value.model].update({
      interest_amount: value.interest_amount,
      interest_paid_date: value.interest_paid_date
    }, {
      where: {
        id: value.bill_id
      },
      transaction
    })
  }


  // add cashbook entry
  let nextVoucherNo = await getPaymentStatementVoucherNo(company_id)
  // cashbook entry
  let lastCashbookEntry = await models.cashbook_audit.findOne({
    where: {
      company_id
    },
    order: [['createdAt', 'DESC']]
  })

  if (!lastCashbookEntry) {
    lastCashbookEntry = {}
    lastCashbookEntry.balance = 0
  }

  let amount = req.body.map(value => value.interest_amount).reduce((acc, value) => acc + Number(value), 0)

  let supplier = await models.supplier.findAll({
    where: {
      user_id : {
        [Op.in]: req.body.map(value => value.supplier_id)
      }
    }
  })

  const cashbook_obj = {
    company_id: company_id,
    created_by: user_id,
    is_cost_per_meter: false,
    particular_type: "Interest Received",
    is_withdraw: false,
    company_bank_id: null,
    cheque_no: null,
    cheque_date: null,
    voucher_no: nextVoucherNo,
    voucher_date: value[0].creaedAt,
    amount: amount,
    remarks: `${supplier.map(value => value.supplier_company).join(", ")} : ${value.map(value => value.bill_no).join(", ")}`,
    is_one_way: true,
    is_verified: false,
    balance: Number(lastCashbookEntry.balance) + Number(amount),
    is_reverted: false,
    able_to_revert: true,
    is_interest_paid: true
  };

  const cashbook_audit = await models.cashbook_audit.create(cashbook_obj, { transaction })


  for (let value of req.body) {
    await models.bill_interest_paid_audit.create({
      company_id,
      created_by: user_id,
      model: value.model,
      party_id: value.party_id,
      bill_id: value.bill_id,
      supplier_id: value.supplier_id,
      bill_no : value.bill_no,
      interest_amount: value.interest_amount,
      cashbook_id: cashbook_audit.id,
      createdAt: value.interest_paid_date
    }, { transaction })

  }

  await transaction.commit();

  res.status(200).json(new ApiResponse(200, null, "Account purchase report created successfully"));
})


const crediterSundryReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id
  const supplier_id = req.query.supplier_id

  // todo attach filters. 
  let {
    is_cash,
    is_payment_due,
    from_date,
    to_date,
    broker,
    bill_no,
    sundry_debitor_type,
    number_of_bills,
  } = req.query

  const end = req.query.end

  const is_time_filters = from_date && to_date

  if (!from_date && !to_date && !end) {
    throw new ApiError(400, "Please provide date range or end year")
  }

  let supplier_condition = {
    company_id,
    role_id: 5,
  }

  let supplierBrokerCondition = {}

  if (supplier_id) {
    supplier_condition.id = supplier_id
  }

  if (broker) {
    supplierBrokerCondition.broker_id = broker
  }


  const suppliers = await models.users.findAll({
    where: supplier_condition,
    include: [
      {
        model: models.supplier,
        required: true
      }
    ]
  })

  const result = await models.sequelize.query(`
    SELECT jtb.id AS bill_id, 
           jtb.invoice_no AS bill_no, 
           jtb.amount, 
           jtb.after_TDS_amount as net_amount, 
           jtb.bill_date, 
           jtb.due_date, 
           jtb.TDS_value AS tds,
           bp.part_payment AS part_payment,
           bp.tds AS bp_tds,
           bp.less_percentage AS less_percentage,
           bp.plus_percentage AS plus_percentage, 
           'purchase_taka_bills' AS model,
           jtb.paid_amount,
			  jtc.total_meter AS meters,
			  jtc.total_taka AS taka,
			  jtc.supplier_id 
    FROM purchase_taka_bills jtb
    JOIN purchase_taka_challan jtc ON jtc.id = jtb.taka_challan_id 
    LEFT JOIN bill_payments bp ON jtb.id = bp.bill_id
      AND bp.createdAt = (
          SELECT MAX(createdAt)
          FROM bill_payments
          WHERE bill_id = jtb.id AND deletedAt IS NULL
          AND model = 'purchase_taka_bills'
      )
    WHERE jtb.deletedAt IS NULL
    AND jtc.deletedAt IS NULL
    AND jtb.is_paid = 0 AND jtb.company_id=${company_id}
    ${is_time_filters
      ? ` AND jtb.createdAt BETWEEN '${from_date}' AND '${to_date}'`
      : ` AND ${getSQLCondition(end, 'jtb.createdAt')}`}
 
    UNION ALL
  
    SELECT 
    jtb.id AS bill_id, 
    jtb.invoice_no AS bill_no, 
    jtb.amount, 
    jtb.after_TDS_amount AS net_amount, 
    jtb.bill_date, 
    jtb.due_date, 
    jtb.TDS_value AS tds,
    bp.part_payment AS part_payment,
    bp.tds AS bp_tds,
    bp.less_percentage AS less_percentage,
    bp.plus_percentage AS plus_percentage, 
    'job_taka_bills' AS model,
    jtb.paid_amount as paid_amount,
    jtc.total_meter AS meters,
    jtc.total_taka AS taka,
    jtc.supplier_id 
  FROM 
    job_taka_bills jtb
  JOIN 
    job_taka_challan jtc ON jtc.id = jtb.taka_challan_id
  LEFT JOIN 
    bill_payments bp ON jtb.id = bp.bill_id
    AND bp.createdAt = (
        SELECT 
            MAX(bp_inner.createdAt)
        FROM 
            bill_payments bp_inner
        WHERE 
            bp_inner.bill_id = jtb.id AND deletedAt IS NULL
            AND bp_inner.model = 'job_taka_bills'
    ) WHERE jtb.company_id=${company_id} AND  jtb.is_paid = 0 AND jtb.deletedAt IS NULL
    ${is_time_filters
      ? ` AND jtb.bill_date BETWEEN '${from_date}' AND '${to_date}'`
      : ` AND ${getSQLCondition(end, 'jtb.bill_date')}`}

    
    UNION ALL
    
    SELECT 
    yb.id AS bill_id, 
    yb.invoice_no AS bill_number, 
    SUM(ybd.quantity_amount) AS amount, 
    yb.net_amount, 
    yb.bill_date, 
    yb.due_date, 
    yb.TDS_amount AS tds, 
    bp.part_payment AS part_payment,
    bp.tds AS bp_tds,
    bp.less_percentage AS less_percentage,
    bp.plus_percentage AS plus_percentage,
    'yarn_bills' AS model,
    yb.paid_amount,
    yb.receive_quantity AS meter,
    SUM(yc.receive_cartoon_pallet) AS taka,
    yb.supplier_company_id AS supplier_id
FROM 
    yarn_bills yb
JOIN 
    yarn_bill_detail ybd 
ON 
    yb.id = ybd.bill_id
LEFT JOIN 
    bill_payments bp 
ON 
    yb.id = bp.bill_id
    AND bp.createdAt = (
        SELECT MAX(createdAt)
        FROM bill_payments
        WHERE bill_id = yb.id AND deletedAt IS NULL
        AND model = 'yarn_bills'
    )
LEFT JOIN 
    yarn_receive_challans yc 
ON 
    yc.id = ybd.yarn_challan_id -- Joining yarn_receive_challans to calculate taka
WHERE 
    yb.deletedAt IS NULL
    AND ybd.deletedAt IS NULL
    AND yb.is_paid = false
    AND yb.company_id=${company_id}
   ${is_time_filters
      ? ` AND yb.bill_date BETWEEN '${from_date}' AND '${to_date}'`
      : ` AND ${getSQLCondition(end, 'yb.bill_date')}`}
GROUP BY 
    yb.id, yb.invoice_no, yb.net_amount, yb.bill_date, yb.due_date, yb.TDS_amount, 
    bp.part_payment, bp.tds, bp.less_percentage, bp.plus_percentage
    
    UNION ALL
    
    SELECT rsb.id AS bill_id, 
           rsb.bill_number AS bill_number, 
           rsb.amount AS amount, 
           rsb.net_amount AS net_amount, 
           rsb.bill_date AS bill_date, 
           rsb.due_date AS due_date, 
           0 AS tds, 
           bp.part_payment AS part_payment,
           bp.tds AS bp_tds,
           bp.less_percentage AS less_percentage,
           bp.plus_percentage AS plus_percentage,
           'receive_size_beam_bill' AS model,
           rsb.paid_amount,
           rsb.total_meter AS meter,
           rsb.total_taka AS taka,
           rsb.supplier_id
    FROM receive_size_beam_bill rsb
    LEFT JOIN bill_payments bp ON rsb.id = bp.bill_id
      AND bp.createdAt = (
          SELECT MAX(createdAt)
          FROM bill_payments
          WHERE bill_id = rsb.id AND deletedAt IS NULL
          AND model = 'receive_size_beam_bill'
      )
    WHERE rsb.deletedAt IS NULL
    AND rsb.status = 'unpaid' AND rsb.company_id=${company_id} AND rsb.deletedAt IS NULL
    ${is_time_filters
      ? ` AND rsb.bill_date BETWEEN '${from_date}' AND '${to_date}'`
      : ` AND ${getSQLCondition(end, 'rsb.bill_date')}`}
    
    UNION ALL

        SELECT 
    jtb.id AS bill_id, 
    jtb.invoice_no AS bill_no, 
    jtb.main_total AS amount, 
    jtb.grand_total AS net_amount, 
    jtb.createdAt AS bill_date, 
    jtb.due_date, 
    jtb.tds_percentable AS tds,
    bp.part_payment AS part_payment,
    bp.tds AS bp_tds,
    bp.less_percentage AS less_percentage,
    bp.plus_percentage AS plus_percentage, 
    'general_purchase_entries' AS model,
    jtb.paid_amount as paid_amount,
    null AS meters,
    null AS taka,
    jtb.supplier_id 
  FROM 
    general_purchase_entries jtb
  LEFT JOIN 
    bill_payments bp ON jtb.id = bp.bill_id
    AND bp.createdAt = (
        SELECT 
            MAX(bp_inner.createdAt)
        FROM 
            bill_payments bp_inner
        WHERE 
            bp_inner.bill_id = jtb.id AND deletedAt IS NULL
            AND bp_inner.model = 'general_purchase_entries'
    ) WHERE jtb.company_id=${company_id} AND  jtb.is_paid = 0 AND jtb.deletedAt IS NULL
    ${is_time_filters
      ? ` AND jtb.createdAt BETWEEN '${from_date}' AND '${to_date}'`
      : ` AND ${getSQLCondition(end, 'jtb.createdAt')}`}

    UNION ALL

    SELECT 
    jtb.id AS bill_id, 
    jtb.invoice_no AS bill_no, 
    jtb.amount AS amount, 
    jtb.net_amount AS net_amount, 
    jtb.bill_date AS bill_date, 
    jtb.due_date, 
    null AS tds,
    bp.part_payment AS part_payment,
    bp.tds AS bp_tds,
    bp.less_percentage AS less_percentage,
    bp.plus_percentage AS plus_percentage, 
    'job_rework_bill' AS model,
    jtb.paid_amount as paid_amount,
    jrc.total_meter AS meters,
    jrc.total_taka AS taka,
    jrc.supplier_id 
  FROM 
    job_rework_bill jtb
  JOIN job_rework_challan jrc ON jrc.id = jtb.job_rework_challan_id
  LEFT JOIN 
    bill_payments bp ON jtb.id = bp.bill_id
    AND bp.createdAt = (
        SELECT 
            MAX(bp_inner.createdAt)
        FROM 
            bill_payments bp_inner
        WHERE 
            bp_inner.bill_id = jtb.id AND deletedAt IS NULL
            AND bp_inner.model = 'job_rework_bill'
    ) WHERE jtb.company_id=${company_id} AND  jtb.is_paid = 0 AND jtb.deletedAt IS NULL
    ${is_time_filters
      ? ` AND jtb.bill_date BETWEEN '${from_date}' AND '${to_date}'`
      : ` AND ${getSQLCondition(end, 'jtb.bill_date')}`}

    UNION ALL
    
    SELECT sb.id AS bill_id, 
           sb.credit_note_number AS bill_number, 
           sb.amount AS amount, 
           sb.net_amount AS net_amount, 
           sb.createdAt AS bill_date, 
           null AS due_date, 
           sb.tds AS tds, 
           bp.part_payment AS part_payment,
           bp.tds AS bp_tds,
           bp.less_percentage AS less_percentage,
           bp.plus_percentage AS plus_percentage,
           'credit_notes' AS model,
           sb.paid_amount,
           sb.total_meter AS meter,
           NULL AS taka,
           sb.supplier_id
    FROM credit_notes sb
    LEFT JOIN credit_note_details sbd ON sb.id = sbd.credit_note_id
    LEFT JOIN bill_payments bp ON sb.id = bp.bill_id
      AND bp.createdAt = (
          SELECT MAX(createdAt)
          FROM bill_payments
          WHERE bill_id = sb.id AND deletedAt IS NULL
          AND model = 'credit_notes'
      )
    WHERE sb.deletedAt IS NULL
    AND sb.is_paid = 0
    AND (sb.credit_note_type= "late" OR (sb.credit_note_type= "other" AND sbd.model IN (
    'purchase_taka_bills', 
    'job_taka_bills',
    'yarn_bills', 
    'receive_size_beam_bill', 
    'job_rework_bill',
    'general_purchase_entries'
    )))
	  AND sb.company_id=${company_id}
    ${is_time_filters
      ? ` AND sb.createdAt BETWEEN '${from_date}' AND '${to_date}'`
      : ` AND ${getSQLCondition(end, 'sb.createdAt')}`};
      
  `, {
    type: models.sequelize.QueryTypes.SELECT,
    raw: true
  })



  let report = []
  for (let supplier of suppliers) {
    
    let supplierReport = {
      ...supplier.dataValues
    }

    supplierReport.bills = []
    
    for (let bill of result) {
      if (bill_no && bill_no != bill.bill_no) {
        continue;
      }

      if (bill.supplier_id == supplier.id) {

        const creditNotes = await models.credit_note_details.findAll({
          where: {
            bill_id: bill.bill_id,
            model: bill.model
          },
          include: [
            {
              model: models.credit_notes,
              required: true
            }
          ]
        })

        const debitNotes = await models.debit_note_details.findAll({
          where: {
            bill_id: bill.bill_id,
            model: bill.model
          },
          include: [
            {
              model: models.debit_notes,
              required: true, 
            }
          ]
        })

        const returnDebitNotes = await models.debit_notes.findAll({
          where: {
            company_id, 
            bill_id: bill.bill_id, 
            model: bill.model
          },
          include: [
            {
              model: models.debit_note_details,
            }
          ]
        })

        supplierReport.bills.push({ ...bill, creditNotes, debitNotes , returnDebitNotes : returnDebitNotes || []})
      }
    }
    report.push(supplierReport)
  }

  res.status(200).json(new ApiResponse(200, report, "Account purchase report created successfully"));
})


const profitAndLossReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const companyId = req.query.company_id

  const { fromDate, toDate } = req.query
  
  if (!fromDate || !toDate) {
    throw new ApiError(400, "Please provide date range: fromDate and toDate");
  }

  const report = await models.sequelize.query(`
    SELECT SUM(amount) as Amount, SUM(after_TDS_amount) as GST_Amount, 'purchase_taka_bills' as Model 
        FROM purchase_taka_bills 
        WHERE company_id = ${companyId} AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'purchase_return' as Model 
        FROM debit_notes 
        WHERE company_id = ${companyId} AND debit_note_type = 'purchase_return' AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT SUM(amount) as Amount, SUM(net_amount) as GST_Amount, 'receive_size_beam_bill' as Model 
        FROM receive_size_beam_bill 
        WHERE company_id = ${companyId} AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'recive_size_beam_return' as Model 
        FROM debit_notes 
        WHERE company_id = ${companyId} AND debit_note_type = 'recive_size_beam_return' AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT SUM(amount) as Amount, SUM(after_TDS_amount) as GST_Amount, 'job_taka_bills' as Model 
        FROM job_taka_bills 
        WHERE company_id = ${companyId} AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT SUM(amount) as Amount, SUM(net_amount) as GST_Amount, 'job_rework_bill' as Model 
        FROM job_rework_bill 
        WHERE company_id = ${companyId} AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT SUM(amount) as Amount, SUM(net_amount) as GST_Amount, 'sale_bills' as Model 
        FROM sale_bills 
        WHERE company_id = ${companyId} AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'sale_return' as Model 
        FROM credit_notes 
        WHERE company_id = ${companyId} AND credit_note_type = 'sale_return' AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT SUM(amount) as Amount, SUM(net_amount) as GST_Amount, 'job_gray_sale_bill' as Model 
        FROM job_gray_sale_bill 
        WHERE company_id = ${companyId} AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT SUM(amount) as Amount, SUM(net_amount) as GST_Amount, 'yarn_sale_bills' as Model 
        FROM yarn_sale_bills 
        WHERE company_id = ${companyId} AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'yarn_sale_return' as Model 
        FROM credit_notes 
        WHERE company_id = ${companyId} AND credit_note_type = 'yarn_sale_return' AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT SUM(amount) as Amount, SUM(net_amount) as GST_Amount, 'beam_sale_bill' as Model 
        FROM beam_sale_bill 
        WHERE company_id = ${companyId} AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'beam_sale_return' as Model 
        FROM credit_notes 
        WHERE company_id = ${companyId} AND credit_note_type = 'beam_sale_return' AND deletedAt IS NULL
        UNION ALL
        SELECT SUM(amount) as Amount, SUM(net_amount) as GST_Amount, 'job_work_bills' as Model 
        FROM job_work_bills 
        WHERE company_id = ${companyId} AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'credit_claim_discount' as Model 
        FROM credit_notes 
        WHERE company_id = ${companyId} AND credit_note_type IN ('discount', 'late') AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'debit_claim_discount' as Model 
        FROM debit_notes 
        WHERE company_id = ${companyId} AND debit_note_type IN ('discount_note', 'claim_note') AND deletedAt IS NULL AND createdAt BETWEEN '${fromDate}' AND '${toDate}'
        UNION ALL
        SELECT COALESCE(SUM(ybd.quantity_amount), 0) AS Amount, 
               yb.net_amount AS GST_Amount, 
               'yarn_bill' AS Model 
        FROM yarn_bills yb 
        JOIN yarn_bill_detail ybd ON ybd.bill_id = yb.id
        WHERE yb.company_id = ${companyId} AND yb.deletedAt IS NULL 
        GROUP BY yb.id, yb.net_amount;
    `, {
    type: models.sequelize.QueryTypes.SELECT,
  })
  
  res.status(200).json(new ApiResponse(200, report, "Account purchase report created successfully"));
})


const generateSalaryReportWorkBasis = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "salary_report",
    opration: "create",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const schema = Joi.object({
    createdAt: Joi.date().required(),
    taka_no: Joi.string().required(),
    inhouse_production_id: Joi.number().required(),
    machine_name: Joi.string().required(),
    quality_id: Joi.number().required(),
    day_meter: Joi.number().required(),
    machine_no: Joi.number().required(),
    beam_load_id: Joi.number().required(),
    user_id: Joi.number().required()
  })

  const arraySchema = Joi.array().items(schema)

  const { error, value } = arraySchema.validate(req.body)

  if (error) {
    throw new ApiError(400, error)
  }

  for (let item of value) {
    const meterAddedOnThatDay = await models.folding_users_reports.findOne({
      where: {
        createdAt: item.createdAt,
        inhouse_production_id: item.inhouse_production_id
      }
    })

    if (meterAddedOnThatDay) {
      await models.folding_users_reports.update({
        day_meter: Number(meterAddedOnThatDay.day_meter) + Number(item.day_meter)
      }, {
        where: {
          createdAt: item.createdAt,
          inhouse_production_id: item.inhouse_production_id
        }
      })
    } else {
      await models.folding_users_reports.create({
        ...item,
        created_by: user_id,
        company_id
      })
    }
  }
  res.locals.messages = "Salary report created successfully"
  res.status(200).json(new ApiResponse(200, {}, "Salary report created successfully"));
})

const generateSalaryReportAdvanced = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "salary_report",
    opration: "create",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const advanceSalaryReportSchema = Joi.object({
    salary_type: Joi.string().max(255).required(),
    user_id: Joi.number().integer().positive().required(),
    mobile_no: Joi.string().required(),
    amount: Joi.number().precision(2).positive().required(),
    is_cash: Joi.boolean().default(false),
    bank_id: Joi.number().optional().allow(null),
    remark: Joi.string().optional().allow(null, ''),
    createdAt: Joi.date().optional(),
  });

  const { error, value } = advanceSalaryReportSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error);
  }

  if (!value.is_cash && !value.bank_id) {
    throw new ApiError(400, "Bank id is required")
  }

  const user = await models.users.findOne({
    where: {
      id: value.user_id,
    },
  })

  if (!user) {
    throw new ApiError(400, "User not found");
  }

  const advanceSalaryReport = await models.advance_salary_reports.create({
    ...value,
    created_by: user_id,
    company_id,
  });


  let nextVoucherNo = await getPaymentStatementVoucherNo(company_id)
  if (value.bank_id) {
    // passbook entry
    // can update amount in passbook 

    const bank_detail = await models.company_bank_details.findOne({
      where: {
        company_id,
        bank_id: value.bank_id
      }
    })

    if (!bank_detail) {
      throw new ApiError(400, "Bank details not found")
    }

    const passbook_object = {
      company_id: company_id,
      created_by: user_id,
      is_cost_per_meter: false,
      particular_type: "Advance salary paid",
      is_withdraw: true,
      company_bank_id: value.bank_id,
      cheque_no: null,
      cheque_date: null,
      voucher_no: nextVoucherNo,
      voucher_date: value.creaedAt,
      amount: value.amount,
      remarks: value.remark,
      is_one_way: true,
      is_verified: true,
      passbook_entry: true,
      is_reverted: false,
      able_to_revert: true,
      balance: Number(bank_detail.balance) - Number(value.amount),
      advance_salary_report_id: advanceSalaryReport.id
    }


    await models.passbook_audit.create(passbook_object)
  }

  if (value.is_cash) {
    // cashbook entry
    let lastCashbookEntry = await models.cashbook_audit.findOne({
      where: {
        company_id
      },
      order: [['createdAt', 'DESC']]
    })

    if (!lastCashbookEntry) {
      lastCashbookEntry = {}
      lastCashbookEntry.balance = 0
    }

    const cashbook_obj = {
      company_id: company_id,
      created_by: user_id,
      is_cost_per_meter: false,
      particular_type: "Advance salary paid",
      is_withdraw: true,
      company_bank_id: null,
      cheque_no: null,
      cheque_date: null,
      voucher_no: nextVoucherNo,
      voucher_date: value.creaedAt,
      amount: value.amount,
      remarks: value.remark,
      is_one_way: true,
      is_verified: true,
      balance: Number(lastCashbookEntry.balance) - Number(value.amount),
      is_reverted: false,
      able_to_revert: true,
      advance_salary_report_id: advanceSalaryReport.id,
    };

    await models.cashbook_audit.create(cashbook_obj)
  }

  res.locals.messages = "Account purchase report created successfully"
  res.status(200).json(new ApiResponse(200, advanceSalaryReport, "Account purchase report created successfully"));
})


const getSalaryReportAdvancedList = catchAsync(async (req, res) => {
  const { page = 0, pageSize = 1, company_id, user_id, search, is_clear, from, to, role_id } = req.query

  const condition = {
    company_id
  }

  const user_condition = {}

  if (from && to) {
    condition.createdAt = createDateRange(from, to)
  }

  if (search) {
    user_condition[Op.or] = [
      {
        first_name: {
          [Op.like]: `%${search}%`,
        },
      }
    ]
  }

  if (user_id) {
    user_condition.id = user_id
  }

  if (role_id) {
    user_condition.role_id = role_id
  }

  if (is_clear) {
    condition.is_clear = is_clear
  }

  const report = await models.advance_salary_reports.findAll({
    where: condition,
    include: [{
      model: models.users
    }]
  })


  const rows = report.slice(page * pageSize, Number(page * pageSize) + Number(pageSize))

  const { total_amount } = report.reduce((acc, item) => {
    acc.total_amount += Number(item.amount)
    return acc
  }, {
    total_amount: 0
  })


  res.status(200).json(new ApiResponse(200, { rows, total_amount, count: report.length }, "Account purchase report created successfully"));
})

const deleteSalaryReportAdvanced = catchAsync(async (req, res) => {
  const id = req.params.id
  const user_id = req.user.id;
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "salary_report",
    opration: "delete",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  await models.advance_salary_reports.destroy({
    where: {
      id, company_id
    }
  })

  res.locals.messages = "Advance salary report deleted successfully"
  res.status(200).json(new ApiResponse(200, null, "Advance salary report deleted successfully"));
})

const generateSalaryReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id
  const salary_type = req.query.salary_type
  const { from, to, time_slice } = req.query

  // ["BEAM pasaria", "BEAM warpar"]
  // ["attendance", "monthly", "on production", "work basis"]

  if (!from || !to || !salary_type || !time_slice) {
    throw new ApiError(400, "Please provide from , to , salary_type and time_slice")
  }

  const dateValidity = moment(from, "DD-MM-YYYY");
  const toValidity = moment(to, "DD-MM-YYYY");
  if (dateValidity.isValid() && toValidity.isValid()) {
    console.log(dateValidity.format());
  } else {
    console.error("Invalid date format!");
    throw new ApiError(400, "Invalid date format!");
  }

  const salaryReport = []

  // Find all employees related information based on salary type 
  const employees = await models.employers.findAll({
    where: {
      company_id,
      salary_type: {
        [Op.like]: `%${salary_type}%`
      }
    },
    include: [
      {
        model: models.users
      }
    ]
  })

  // Get All inhouse quality related information 
  const allInhouseQuality = await models.inhouse_quality.findAll({
    where: {
      company_id
    },
    include: [
      {
        model: models.inhouse_beam_rate
      }
    ]
  })

  switch (salary_type) {
    case "work basis":
      
      // ***** Work basis report generation related information ***** // 
      // Based on report data insert into folding_users_reports table based on that this report is generate 

      for (let user of employees) {
        const result = await getWorkbasisSalaryReport({
          user_id: user.user_id,
          company_id,
          from,
          to,
          allInhouseQuality
        })

        salaryReport.push({
          ...user.dataValues,
          result
        })
      }
      break;
    case "monthly":

      // Fetch vehicle user related inforamtion ==================
      let vehicleUsers = await models.vehicles.findAll({
        include: [{
          model: models.users,
          where: {
            company_id
          },
          required: true
        }]
      })

      for (let user of employees) {
        salaryReport.push({
          ...user.dataValues,
        })
      }

      for (let user of vehicleUsers) {
        const result = await getMonthlySalaryReportForVehicle({
          user_id: user.user_id,
          company_id,
          from,
          to,
          allInhouseQuality
        })
        salaryReport.push({
          ...user.dataValues,
          result
        })
      }
      break;
    case "attendance":
      for (let user of employees) {
        const attendanceCount = await models.user_attendances.findAll({
          attributes: [[models.sequelize.fn('SUM', models.sequelize.col('present_count')), 'total_present_count']],
          where: {
            user_id: user.user_id,
            company_id,
            createdAt: createDateRange(from, to)
          }
        })

        salaryReport.push({
          ...user.dataValues,
          total_present_count: attendanceCount[0].dataValues.total_present_count
        })
      }
      break;
    case "on production":
      // **** How Production based report generate **** // 

      // 1. Fetch all folding user 
      // 2. Fetch all inhouse taka related information where have folding user id 
      // 3. Fetch rework related information based on inhouse taka information 
      // 4. Salary generate 
      //   On folding user create time we select per taka and per meter option and based on 
      //   that need to generate salary related information 
      //   Two option we have per taka and per meter 

      const foldingUser = await models.folding_mending_user_details.findAll({
        where: {
          company_id
        },
        include: [{
          model: models.users
        }]
      })
      for (let user of foldingUser) {
        const result = await models.inhouse_production.findAll({
          where: {
            folding_user_id: user.user_id,
            createdAt: createDateRange(from, to)
          }
        })

        let inhouse_taka_number = result.map((element) => element.taka_no) ; 
        let total_rework_meter = 0 ; 

        let rework_details = await models.job_rework_challan_details.findAll({
          where: {
            taka_no: {
              [Op.in]: inhouse_taka_number
            }
          },
          include: [
            {
              model: models.job_rework_challan,
              where: {
                company_id: company_id
              }
            }
          ]
        });

        rework_details.map((element) => {
          total_rework_meter += +element.received_meter
        })

        const { total_meter } = result.reduce((acc, value) => {
          acc.total_meter += Number(value.meter)
          return acc
        }, {
          total_meter: 0
        })

        salaryReport.push({
          ...user.dataValues,
          type: "folding",
          total_meter,
          total_folding_production_taka: result.length, 
          total_rework_taka: rework_details.length, 
          total_rework_meter: total_rework_meter
        })
      }
    case "BEAM warpar":
      // ******* Beam Wraper report information ******** //
    
      for (let user of employees) {
        const result = await getBeamWarperSalaryReport({
          user_id: user.user_id,
          company_id,
          from,
          to,
          allInhouseQuality
        })

        salaryReport.push({
          ...user.dataValues,
          result
        })
      }
      break;
    case "BEAM pasaria":
      // ********* Beam pasaria report information ******** //
      // Also need to generate report information based on data select

      for (let user of employees) {
        const result = await getBeamPasariaSalaryReport({
          user_id: user.user_id,
          company_id,
          from,
          to,
          allInhouseQuality
        })
        salaryReport.push({
          ...user.dataValues,
          result
        })
      }
      break;
    default:
      break
  }

  // for loop and join object of user_salary_component_details
  const salary_report = []
  for (let user of salaryReport) {
    const components = await models.user_salary_component_details.findOne({
      where: {
        user_id: user.user_id,
        company_id,
        time_slice,
        createdAt: createDateRange(from, to)
      }
    })

    const advance_salary = await models.advance_salary_reports.findAll({
      where: {
        user_id: user.user_id,
        company_id,
        createdAt: createDateRange(from, to)
      }
    })

    const salary_paid_log = await models.user_salary_paid_logs.findAll({
      where: {
        user_id: user.user_id,
        company_id,
        from: from,
        to: to,
        time_slice
      }
    })

    salary_report.push({
      ...user,
      components,
      advance_salary,
      salary_paid_log
    })
  }

  res.status(200).json(new ApiResponse(200, { salary_report }, "Accountant salary report generated successfully"));
})

const createSalaryReportComponent = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "salary_report",
    opration: "create",
    user_id,
    company_id,
  })

  if (!permission) {
    throw new ApiError(401, "Permission Denied")
  }

  const schema = Joi.object({
    user_id: Joi.number().integer().required(),
    bonus: Joi.number().optional().allow(0),
    deduction: Joi.number().optional().allow(0),
    cf_advance: Joi.number().optional().allow(0),
    time_slice: Joi.valid('month', '1_to_15', '16_to_31').required(),
    createdAt: Joi.date().required(),
    salary_type: Joi.string().required(),
  });

  const { value, error } = schema.validate(req.body)

  if (error) {
    throw new ApiError(400, error)
  }

  await models.user_salary_component_details.destroy({
    where:{
      company_id: company_id, 
      user_id: value.user_id
    }
  })

  const salaryComponent = await models.user_salary_component_details.create({
    ...value,
    created_by: user_id,
    company_id
  })

  res.status(200).json(new ApiResponse(200, {}, "Salary saved successfully"));
})

const deleteSalaryReportComponent = catchAsync(async (req, res) => {

  const user_id = req.user.id;
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "salary_report",
    opration: "delete",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const schema = Joi.object({
    user_id: Joi.number().integer().required(),
    time_slice: Joi.valid('month', '1_to_15', '16_to_31').required(),
    from: Joi.date().required(),
    to: Joi.date().required(),
    salary_type: Joi.string().required(),
  })

  const arraySchema = Joi.array().items(schema)

  const { error } = arraySchema.validate(req.body)

  if (error) {
    throw new ApiError(400, error)
  }
  for (let value of req.body) {
    await models.advance_salary_reports.destroy({
      where: {
        user_id: value.user_id,
        company_id,
        createdAt: createDateRange(value.from, value.to)
      }
    })
  }

  res.status(200).json(new ApiResponse(200, {}, "Salary component deleted successfully"));
})

const savePaidSalaryReport = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "salary_report",
    opration: "create",
    user_id,
    company_id,
  })

  if (!permission) {
    throw new ApiError(401, "Permission Denied")
  }

  const userSalaryPaidLogValidationSchema = Joi.object({
    user_id: Joi.number().integer().min(1).allow(null), // Optional
    amount: Joi.number().min(0).allow(null), // Optional
    from: Joi.string().allow(null), // Optional
    to: Joi.string().allow(null), // Optional
    createdAt: Joi.date().optional(),
    total_amount: Joi.number().min(0).allow(null),
  });

  const arraySchema = Joi.array().items(userSalaryPaidLogValidationSchema)

  const { value, error } = arraySchema.validate(req.body)

  if (error) {
    throw new ApiError(400, error)
  }

  const userSalaryPaidLog = await models.user_salary_paid_logs.bulkCreate(value.map((item) => ({ ...item, created_by: user_id, company_id })))

  res.status(200).json(new ApiResponse(200, {}, "Account paid report created successfully"));
})

const getSalaryReportWorkBasisList = catchAsync(async (req, res) => {
  const {
    machine_name, machine_no, month, company_id, is_user_group, user_id
  } = req.query

  
  const { firstRange, secondRange, fullRange } = getDateRangesForHalfMonthPair(month)

  // Get All inhouse quality related list information 
  let allCompanyQuality = await models.inhouse_quality.findAll({
    where: {
      company_id
    }
  })

  // const {firstRange, secondRange, fullRange} = getDateRangesForHalfMonthPair(month)
  const result = {};
  let advance_amount = 0
  
  if (!Number(is_user_group) && req.query.user_id) {

    // Fetch folding user related report information 
    const folding_details = await models.folding_users_reports.findAll({
      where: {
        company_id,
        machine_name,
        //user_id : req.query.user_id,
        createdAt: createDateRange(fullRange.from, fullRange.to)
      }
    })


    for (let day = 1; day <= 31; day++) {
      result[day] = {}; // Each day contains a map of machine_no to its values
    }



    // Machine number wise production taka related information 
    folding_details.forEach((detail) => {
      // Extract the date and machine_no
      const date = new Date(detail.createdAt).getDate(); // Get the day of the month (1-31)
      const machineNo = detail.machine_no;

      // Ensure the day object exists
      if (!result[date][machineNo]) {
        result[date][machineNo] = detail
      }
    });


    // Quality wise total amount and taka meter related information 
    let qualityWiseReport = []
    for (let quality of allCompanyQuality) {
      const firstRangeQualityWiseMeters = await models.folding_users_reports.findAll({
        where: {
          company_id,
          machine_name,
          createdAt: createDateRange(firstRange.from, firstRange.to),
          quality_id: quality.id,
          //user_id : req.query.user_id 
        }
      })

      const secondRangeQualityWiseMeters = await models.folding_users_reports.findAll({
        where: {
          company_id,
          machine_name,
          createdAt: createDateRange(secondRange.from, secondRange.to),
          quality_id: quality.id,
          //user_id : req.query.user_id
        }
      })

      const firstRangeQualityWiseMetersAcc = firstRangeQualityWiseMeters.reduce((acc, value) => {
        acc.total_meter += Number(value.day_meter + value.night_meter) || 0;

        return acc
      }, {
        total_meter: 0
      })

      const secondRangeQualityWiseMetersAcc = secondRangeQualityWiseMeters.reduce((acc, value) => {
        acc.total_meter += Number(value.day_meter + value.night_meter) || 0;
        return acc
      }, {
        total_meter: 0
      })

      let amountFirstRange = firstRangeQualityWiseMetersAcc.total_meter * Number(quality.production_rate)
      let amountSecondRange = secondRangeQualityWiseMetersAcc.total_meter * Number(quality.production_rate)

      qualityWiseReport.push({
        ...quality.dataValues,
        "1_to_15_total_meter": firstRangeQualityWiseMetersAcc.total_meter,
        "16_to_31_total_meter": secondRangeQualityWiseMetersAcc.total_meter,
        "1_to_15_total_amount": amountFirstRange,
        "16_to_31_total_amount": amountSecondRange
      })

      const userAdvanced = await models.advance_salary_reports.findAll({
        company_id,
        user_id,
        createdAt: createDateRange(fullRange.from, fullRange.to)
      })

      const acc = userAdvanced.reduce((acc, value) => {
        acc.advance_amount += Number(value.amount || 0)
        return acc
      }, {
        advance_amount: 0
      })

      advance_amount = acc.advance_amount
    }
    const invovled_machine = Object.values(result)
      .flatMap(day => Object.keys(day)) // Get keys for each day's object
      .filter((key, index, array) => array.indexOf(key) === index);


    return res.status(200).json(new ApiResponse(200, { result, qualityWiseReport, invovled_machine, advance_amount }))

  }

  if (is_user_group && machine_no) {
    // const employeCondition = {
    //   company_id,
    //   salary_type: "work basis"
    // }
    // const employee = await models.employers.findAll({
    //   where: employeCondition,
    //   include: [{
    //     model: models.users
    //   }]
    // })

    for (let day = 1; day <= 31; day++) {
      result[day] = {}; // Each day contains a map of machine_no to its values
    }

    const folding_details = await models.folding_users_reports.findAll({
      where: {
        company_id,
        machine_name,
        machine_no,
        createdAt: createDateRange(fullRange.from, fullRange.to)
      },
      include: [{
        model: models.users
      }]
    })

    folding_details.forEach((detail) => {
      // Extract the date and machine_no
      const date = new Date(detail.createdAt).getDate(); // Get the day of the month (1-31)
      const user_id = detail.user_id;

      // Ensure the day object exists
      if (!result[date][user_id]) {
        result[date][user_id] = detail
      }
    });
  }

  const involvedUsers = Object.values(result)
    .flatMap(day => Object.values(day)) // Flatten all users across days
    .reduce((acc, user) => {
      // Check if the user ID is already in the accumulator, if not, add their username
      if (!acc.some(u => u.id === user.user.id)) {
        acc.push({ id: user.user.id, userName: user.user.username, first_name: user.user.first_name, last_name: user.user.last_name });
      }
      return acc;
    }, []);

  res.status(200).json(new ApiResponse(200, { result, involvedUsers }, "Account purchase report created successfully"));
})


const generateLedgerReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;

  const { start, end, company_id, particular_type, id, from_date, to_date } =
    req.query;

  if (!from_date && !to_date) {
    throw new ApiError(400, "Please provide date range: from_date and to_date");
  }

  let ledger = {};
  let party_response = [];
  let supplier_response = [];
  let passBookCashbook_response = [];
  switch (particular_type) {
    case "party":
      let query = `
    SELECT 
      sc.party_id AS party_id, 
      NULL AS supplier_id, 
      sb.id AS bill_id, 
      'sale_bills' AS model, 
      sb.invoice_no AS bill_no, 
      sb.createdAt, 
      sb.total_taka AS taka, 
      sb.total_meter AS meter, 
      sb.amount, 
      sb.due_days,
      NULL AS is_paid,
      NULL AS paid_amount,
      NULL AS interest_paid_date,
      NULL AS interest_amount,
      sb.net_amount
  FROM sale_bills sb
  JOIN sale_challans sc ON sc.id = sb.sale_challan_id 
  WHERE sb.company_id = ${company_id} AND sb.deletedAt IS NULL 
  AND sc.party_id = ${id}
  AND sb.createdAt BETWEEN '${from_date}' AND '${to_date}'

  UNION ALL

  SELECT 
      bsb.party_id AS party_id, 
      NULL AS supplier_id, 
      bsb.id AS bill_id, 
      'job_gray_sale_bill' AS model, 
      bsb.invoice_no AS bill_no, 
      bsb.createdAt, 
      bsb.total_taka AS taka, 
      bsb.total_meter AS meter, 
      bsb.amount, 
      bsb.due_days,
      bsb.is_paid,
      bsb.paid_amount,
      bsb.interest_paid_date,
      bsb.interest_amount,
      bsb.net_amount
  FROM job_gray_sale_bill bsb
  WHERE bsb.company_id = ${company_id} AND bsb.deletedAt IS NULL AND bsb.party_id = ${id}
  AND bsb.createdAt BETWEEN '${from_date}' AND '${to_date}'
`;

      party_response = await models.sequelize.query(query, {
        type: models.sequelize.QueryTypes.SELECT,
      });
      break;
    case "supplier":
      let supplierQuery = `
     SELECT
	jtb.id AS bill_id,
	jtb.invoice_no AS bill_no,
	jtb.amount,
	jtb.net_amount,
	jtb.bill_date AS createdAt,
	jtb.due_date,
	jtb.TDS_value AS tds,
	'purchase_taka_bills' AS model,
	jtb.paid_amount
FROM
	purchase_taka_bills jtb
	JOIN purchase_taka_challan jtc ON jtc.id = jtb.taka_challan_id
WHERE
	jtc.supplier_id = ${id}
	AND jtb.deletedAt IS NULL
	AND jtc.deletedAt IS NULL
	AND jtc.company_id = ${company_id}
  AND jtb.createdAt BETWEEN '${from_date}' AND '${to_date}'
	
UNION

SELECT
	jpe.id AS bill_id,
	jpe.invoice_no AS bill_number,
	jpe.after_tds_amount AS amount,
	jpe.grand_total AS net_amount,
	jpe.createdAt,
	jpe.due_date AS due_date,
	jpe.tds_percentable AS tds,
	'general_purchase_entries' AS model,
	jpe.is_paid
FROM
	general_purchase_entries jpe
WHERE
	jpe.supplier_id = ${id}
	AND jpe.company_id = ${company_id}
	AND jpe.deletedAt IS NULL
  AND jpe.createdAt BETWEEN '${from_date}' AND '${to_date}'
	
UNION

SELECT
	jtb.id AS bill_id,
	jtb.invoice_no AS bill_no,
	jtb.amount,
	jtb.net_amount,
	jtb.bill_date AS createdAt,
	jtb.due_date,
	jtb.TDS_value AS tds,
	'job_taka_bills' AS model,
	jtb.paid_amount
FROM
	job_taka_bills jtb
	JOIN job_taka_challan jtc ON jtc.id = jtb.taka_challan_id
WHERE
	jtc.supplier_id = ${id}
	AND jtb.deletedAt IS NULL
	AND jtc.deletedAt IS NULL
	AND jtc.company_id = ${company_id}
  AND jtb.createdAt BETWEEN '${from_date}' AND '${to_date}'
	
UNION

SELECT
	yb.id AS bill_id,
	yb.invoice_no AS bill_number,
	SUM(ybd.quantity_amount) AS amount,
	yb.after_TDS_amount AS net_amount,
	yb.bill_date AS createdAt,
	yb.due_date,
	yb.TDS_amount AS tds,
	'yarn_bills' AS model,
	yb.paid_amount
FROM
	yarn_bills yb
	JOIN yarn_bill_detail ybd ON yb.id = ybd.bill_id
WHERE
	yb.supplier_company_id = ${id}
	AND yb.deletedAt IS NULL
	AND ybd.deletedAt IS NULL
	AND yb.company_id = ${company_id}
  AND yb.createdAt BETWEEN '${from_date}' AND '${to_date}'
GROUP BY
	yb.id,
	yb.invoice_no,
	yb.net_amount,
	yb.bill_date,
	yb.due_date,
	yb.TDS_amount
	
UNION

SELECT
	rsb.id AS bill_id,
	rsb.bill_number AS bill_number,
	rsb.amount AS amount,
	rsb.net_amount AS net_amount,
	rsb.bill_date AS createdAt,
	rsb.due_date AS due_date,
	0 AS tds,
	'receive_size_beam_bill' AS model,
	rsb.paid_amount
FROM
	receive_size_beam_bill rsb
WHERE
	rsb.supplier_id = ${id}
	AND rsb.deletedAt IS NULL
	AND rsb.status = 'unpaid'
	AND rsb.company_id = ${company_id}
  AND rsb.createdAt BETWEEN '${from_date}' AND '${to_date}'
	
UNION

SELECT
	sb.id AS bill_id,
	sb.invoice_no AS bill_number,
	sb.amount AS amount,
	sb.net_amount AS net_amount,
	sb.bill_date AS createdAt,
	sb.due_date AS due_date,
	0 AS tds,
	'beam_sale_bill' AS model,
	sb.paid_amount
FROM
	beam_sale_bill sb
	JOIN beam_sale bs ON bs.id = sb.beam_sale_id
WHERE
	bs.supplier_id = ${id}
	AND sb.deletedAt IS NULL
	AND bs.deletedAt IS NULL
	AND sb.company_id = ${company_id}
  AND sb.createdAt BETWEEN '${from_date}' AND '${to_date}'
	
UNION

SELECT
	jrb.id AS bill_id,
	jrb.invoice_no AS bill_number,
	jrb.amount AS amount,
	jrb.net_amount AS net_amount,
	jrb.bill_date AS createdAt,
	jrb.due_date AS due_date,
	0 AS tds,
	'job_rework_bill' AS model,
	jrb.paid_amount
FROM
	job_rework_bill jrb
	JOIN job_rework_challan jrc ON jrb.job_rework_challan_id = jrc.id
WHERE
	jrc.supplier_id= ${id} 
  AND jrc.deletedAt IS NULL
	AND jrb.deletedAt IS NULL
	AND jrb.company_id = ${company_id}
  AND jrb.createdAt BETWEEN '${from_date}' AND '${to_date}'
	
UNION

SELECT
	bsb.id AS bill_id,
	bsb.invoice_no AS bill_number,
	bsb.amount,
	bsb.net_amount,
	bsb.createdAt,
	bsb.due_date AS due_days,
	0 AS tds,
	'job_work_bills' AS model,
	bsb.paid_amount
FROM
	job_work_bills bsb
	JOIN job_works jw ON jw.id = bsb.job_work_id
WHERE
	bsb.company_id = ${company_id}
	AND bsb.deletedAt IS NULL
	AND jw.supplier_id = ${id}
  AND bsb.createdAt BETWEEN '${from_date}' AND '${to_date}'
	
UNION

SELECT
	ysb.id AS bill_id,
	ysb.invoice_no AS bill_number,
	ysb.amount,
	ysb.net_amount,
	ysb.createdAt,
	ysb.due_date AS due_days,
	0 AS tds,
	'yarn_sale_bills' AS model,
	ysb.paid_amount
FROM
	yarn_sale_bills ysb
	JOIN yarn_sales ys ON ysb.yarn_sale_id = ys.id
WHERE
	ysb.company_id = ${company_id}
	AND ysb.deletedAt IS NULL
	AND ys.supplier_id = ${id}
  AND ysb.createdAt BETWEEN '${from_date}' AND '${to_date}'
	`;

      supplier_response = await models.sequelize.query(supplierQuery, {
        type: models.sequelize.QueryTypes.SELECT,
      });
    default:
      let passbookAudit = await models.passbook_audit.findAll({
        attributes: {
          include: [[sequelize.literal("'passbook_model'"), "type"]],
        },
        where: {
          particular_type,
          company_id,
          voucher_date: createDateRange(from_date, to_date)
        },
        include: [{
          model: models.company_bank_details
        }]
      })

      let cashbookAudit = await models.cashbook_audit.findAll({
        attributes: {
          include: [[sequelize.literal("'cashbook_model'"), "type"]],
        },
        where: {
          particular_type,
          company_id,
          voucher_date: createDateRange(from_date, to_date)
        },
        include: [{
          model: models.company_bank_details
        }]
      })

      passBookCashbook_response = [...passbookAudit, ...cashbookAudit]
      break;
  }

  let credit_debit_result = undefined ; 
  let bill_payments = undefined ; 
  let journal_payment_res = [] ; 
  let journal_payment = []

  if (particular_type == "supplier" || particular_type  == "party"){
    credit_debit_result = await models.sequelize.query(
      `
        SELECT 
        bs.party_id AS party_id, 
        bs.supplier_id, 
        bs.id AS bill_id, 
        'credit_notes' AS model, 
        bs.credit_note_number AS bill_no, 
        bs.createdAt, 
        bs.total_taka AS taka, 
        bs.total_meter AS meter, 
        bs.net_amount AS amount, 
        NULL AS due_days,
        bs.is_paid,
        null AS paid_amount,
        1 AS interest_paid_date,
        null AS interest_amount
        FROM credit_notes bs
        WHERE bs.company_id = ${company_id} AND bs.deletedAt IS NULL 
        AND bs.createdAt BETWEEN '${from_date}' AND '${to_date}'
        ${particular_type === "supplier" || particular_type === "party"
        ? `AND bs.${particular_type}_id = ${id}`
        : "AND supplier_id = 0"
        } AND bs.credit_note_type in (
          'beam_sale_return', 'yarn_sale_return', 'sale_return'
        )
  
        UNION ALL
  
        SELECT 
        bs.party_id AS party_id, 
        bs.supplier_id, 
        bs.id AS bill_id, 
        'credit_notes' AS model, 
        bs.credit_note_number AS bill_no, 
        bs.createdAt, 
        bs.total_taka AS taka, 
        bs.total_meter AS meter, 
        bs.net_amount AS amount, 
        NULL AS due_days,
        bs.is_paid,
        null AS paid_amount,
        1 AS interest_paid_date,
        null AS interest_amount
        FROM credit_notes bs
        WHERE bs.company_id = ${company_id} AND bs.deletedAt IS NULL 
        AND bs.createdAt BETWEEN '${from_date}' AND '${to_date}'
        ${particular_type === "supplier" || particular_type === "party"
        ? `AND bs.${particular_type}_id = ${id}`
        : "AND supplier_id = 0"
        } AND bs.id in (
          select credit_note_id from 
          credit_note_details
          where deletedAt is null
        )
  
        UNION ALL
  
        SELECT 
        bs.party_id AS party_id, 
        bs.supplier_id, 
        bs.id AS bill_id, 
        'debit_notes' AS model, 
        bs.debit_note_number AS bill_no, 
        bs.createdAt, 
        bs.total_taka AS taka, 
        bs.total_meter AS meter, 
        bs.net_amount AS amount, 
        NULL AS due_days,
        bs.is_paid,
        bs.paid_amount,
        1 AS interest_paid_date,
        NULL AS interest_amount
        FROM debit_notes bs
        WHERE bs.company_id = ${company_id} AND bs.deletedAt IS NULL
        AND bs.createdAt BETWEEN '${from_date}' AND '${to_date}' 
        ${particular_type === "supplier" || particular_type === "party"
        ? `AND bs.${particular_type}_id = ${id}`
        : "AND supplier_id = 0"
        } AND bs.id in (
          SELECT debit_note_id 
          from debit_note_details
          WHERE deletedAt is null
        )
  
        UNION ALL 
  
        SELECT 
        bs.party_id AS party_id, 
        bs.supplier_id, 
        bs.id AS bill_id, 
        'debit_notes' AS model, 
        bs.debit_note_number AS bill_no, 
        bs.createdAt, 
        bs.total_taka AS taka, 
        bs.total_meter AS meter, 
        bs.net_amount AS amount, 
        NULL AS due_days,
        bs.is_paid,
        bs.paid_amount,
        1 AS interest_paid_date,
        NULL AS interest_amount
        FROM debit_notes bs
        WHERE bs.company_id = ${company_id} AND bs.deletedAt IS NULL
        AND bs.debit_note_type in ('yarn_return', 'recive_size_beam_return', 'purchase_return')
        AND bs.createdAt BETWEEN '${from_date}' AND '${to_date}' 
        ${particular_type === "supplier" || particular_type === "party"
        ? `AND bs.${particular_type}_id = ${id}`
        : "AND supplier_id = 0"
        }
      `,
      {
        type: models.sequelize.QueryTypes.SELECT,
      }
    );
    
    const billPaymentCondition = {
      company_id,
      createdAt: createDateRange(from_date, to_date),
    };
  
    const billPaymentDetailCondition = {};
  
    if (particular_type == "supplier") {
      billPaymentDetailCondition.supplier_id = id;
    } else {
      billPaymentDetailCondition.party_id = id;
    }
  
    bill_payments = await models.bill_payment_detail.findAll({
      attributes: {
        include: [[sequelize.literal("'bill_payments'"), "type"]],
      },
      where: billPaymentCondition,
      include: [
        {
          model: models.bill_payments,
          where: {
            ...billPaymentDetailCondition,
          },
        },
        {
          model: models.company_bank_details
        },
        {
          model: models.supplier,
        }, 
      ],
    });
  
  }
  
  journal_payment_res = await models.sequelize.query(
    `SELECT *, 'journal_payment_voucher' AS type FROM journal_payment_voucher
    WHERE company_id=${company_id}
    AND createdAt BETWEEN '${from_date}' AND '${to_date}'
    ${particular_type === "party" || particular_type === "supplier"
          ? `AND (from_${particular_type}_id = ${id} OR to_${particular_type}_id = ${id})`
          : `AND (from_particular = '${particular_type}' OR to_particular = '${particular_type}')`
        } `,
        {
          type: models.sequelize.QueryTypes.SELECT,
        }
  );

  console.log(journal_payment_res);
  

  for (let payment of journal_payment_res) {
    const company_bank_detail = await models.company_bank_details.findOne({
      where: {
        company_id: payment.company_id
      }
    })

    payment.company_bank_details = company_bank_detail

    journal_payment.push(payment)
  }

  let results = [
    ...party_response,
    ...credit_debit_result || [],
    ...bill_payments || [],
    ...journal_payment,
    ...supplier_response,
    ...passBookCashbook_response
  ];

  const groupedResults = _.groupBy(results, (item) =>
    moment(item.createdAt).format("DD/MM/YYYY")
  );

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { groupedResults },
        "Account purchase report created successfully"
      )
    );
});

const generateParticularLedgerReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const show_all = req.query.show_all;
  const entry_type = req.query.entry_type; // passbook or cashbook or both

  let from_date = req.query.from_date;
  let to_date = req.query.to_date;
  let particular_type = req.query.particular_type;
  let id = req.query.id ; 

  let response = [];

  const condition = {};
  const passbookCondition = {}
  const cashbookCondition = {}

  if (particular_type) {
    condition.particular_type = particular_type
  }
    switch(particular_type){
    case "supplier":
      const billPayments = await models.bill_payment_detail.findAll({
         where : {
            supplier_id : id
         }
      })

      passbookCondition.id = {
        [Op.in] : billPayments.map(value => value.passbook_id)
      }

      cashbookCondition.id = {
        [Op.in] : billPayments.map(value => value.cashbook_id)
      }

     break;
     case "party":
      const partyBillPayments = await models.bill_payment_detail.findAll({
         where : {
            party_id : id
         }
      })

      passbookCondition.id = {
        [Op.in] : partyBillPayments.map(value => value.passbook_id)
      }

      cashbookCondition.id = {
        [Op.in] : partyBillPayments.map(value => value.cashbook_id)
      }
      break;
    default:
      break;
  }
  if (entry_type === 'passbook' || entry_type === 'both') {
    let filtercondition = {} ; 
    if (particular_type !== "supplier" &&  particular_type !== "party"){
      filtercondition.particular_type = particular_type ; 
    }
    const passbook_audits = await models.passbook_audit.findAll({
      attributes: {
        include: [
          [sequelize.literal("'passbook_audit'"), 'model']
        ]
      },
      where: {
        ...filtercondition,
        ...passbookCondition,
        company_id,
        createdAt: createDateRange(from_date, to_date)
      }
    })

    response = [...response, ...passbook_audits]

  }

  if (entry_type === 'cashbook' || entry_type === 'both') {
    let filtercondition = {} ; 
    if (particular_type !== "supplier" &&  particular_type !== "party"){
      filtercondition.particular_type = particular_type ; 
    }
    const cashbook_audit = await models.cashbook_audit.findAll({
      attributes: {
        include: [
          [sequelize.literal("'cashbook_audit'"), 'model']
        ]
      },
      where: {
        ...filtercondition, 
        ...cashbookCondition,
        company_id,
        createdAt: createDateRange(from_date, to_date)
      }
    })


    response = [...response, ...cashbook_audit]
  }


  if (show_all) {
    const opening_current_update = await models.current_opening_updates.findAll({
      attributes: {
        include: [
          [sequelize.literal("'opening_current_update'"), 'model']
        ]
      },
      where: {
        ...condition,
        company_id,
        createdAt: createDateRange(from_date, to_date)
      }
    })

    response = [...response, ...opening_current_update]
  }


  // switch(particular_type){
  //   case "supplier":
  //     const passbook = await models.passbook_audit.findAll({
  //       attributes: {
  //         include: [
  //           [sequelize.literal("'passbook_audit'"), 'model']
  //         ]
  //       },
  //       where: {
  //         ...condition,
  //         company_id,
  //         createdAt: createDateRange(from_date, to_date)
  //       },
  //       include : [{
  //         model : models.bill_payment_detail,
  //         required : true,
  //         where : {
  //           supplier_id : id
  //         }
  //       }]
  //     })

  //     const cashbook = await models.cashbook_audit.findAll({
  //       attributes: {
  //         include: [
  //           [sequelize.literal("'cashbook_audit'"), 'model']
  //         ]
  //       },
  //       where: {
  //         ...condition,
  //         company_id,
  //         createdAt: createDateRange(from_date, to_date)
  //       },
  //       include : [{
  //         model : models.bill_payment_detail,
  //         required : true,
  //         where : {
  //           supplier_id : id
  //         }
  //       }]
  //     })

  //     response = [...response, ...passbook, ...cashbook]
  //    break;
  //    case "party":
  //     const passbook_party = await models.passbook_audit.findAll({
  //       where: {
  //         ...condition,
  //         company_id,
  //         createdAt: createDateRange(from_date, to_date)
  //       },
  //       include : [{
  //         model : models.bill_payment_detail,
  //         required : true,
  //         where : {
  //           party_id : id
  //         }
  //       }]
  //     })

  //     const cashbook_party = await models.cashbook_audit.findAll({
  //       where: {
  //         ...condition,
  //         company_id,
  //         createdAt: createDateRange(from_date, to_date)
  //       },
  //       include : [{
  //         model : models.bill_payment_detail,
  //         required : true,
  //         where : {
  //           party_id : id
  //         }
  //       }]
  //     })

  //     response = [...response, ...passbook_party, ...cashbook_party]
  //     break;
  //   default:
  //     break;
  // }

  res.status(200).json(new ApiResponse(200, { ledgerReport: response }, "Account purchase report created successfully"));
})


const generateCostPerMeterReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const from = req.query.from;
  const to = req.query.to;


  const particulars = await models.passbook_particular_type.findAll({
    where: {
      is_main: true,
      is_cost_per_meter: true,
      [Op.or]: [{
        company_id
      }, {
        company_id: null
      }]
    }
  })

  const result = generateMonthlyObjectsWithParticularNames(from, to, particulars)

  // TODO :
  for (const [date, dateObject] of Object.entries(result)) {
    try {
      // Get the particular_list for the current date
      const particular_list = dateObject.particular_list;
      const range = dateObject.range;

      // Update particular_lis
      const new_particular_list = await updateParticularList(company_id, range.start, range.end, particular_list);

      // Assign the updated particular_list back to the result object
      result[date].particular_list = new_particular_list;
    } catch (error) {
      console.error(`Error processing date ${date}:`, error);
    }
  }



  res.status(200).json(new ApiResponse(200, { result }, "Account purchase report created successfully"));
})

const confirmCostPerMeterReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    user_id,
    company_id,
    sub_module: "cost-per-meter",
    opration: "update"
  })

  if (!permission) {
    throw new ApiError(403, "You don't have permission to update cost per meter report");
  }

  const schema = Joi.object({
    month: Joi.string().required(),
    metadata: Joi.string().required(),
  })

  const { value, error } = schema.validate(req.body)

  if (error) {
    throw new ApiError(401, error)
  }

  await models.cost_per_meter_logs.create({
    ...value, company_id, created_by: user_id
  })
  res.status(200).json(new ApiResponse(200, {}, "Account purchase report created successfully"));

})

const profiteLossReport = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  const {startDate, endDate} = req.query ; 


  const profitLossData = await models.sequelize.query(`
    select 0 as Amount, sum(net_amount) as GST_Amount, 'yarn_bills' as Model from yarn_bills
    where company_id = ${company_id} and deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL
    SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'yarn_return' as Model from debit_notes 
    where company_id = ${company_id} and debit_note_type = 'yarn_return' AND deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL
    select SUM(amount) as Amnount, SUM(after_TDS_amount) as GST_Amount, 'purchase_taka_bills' as Model FROM purchase_taka_bills 
    where company_id = ${company_id} AND deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL
    SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'purchase_return' as Model from debit_notes 
    where company_id = ${company_id} and debit_note_type = 'purchase_return' AND deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION  ALL 
    select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'receive_size_beam_bill' as Model FROM receive_size_beam_bill 
    where company_id = ${company_id} AND deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}' 
    UNION ALL 
    SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'recive_size_beam_return' as Model from debit_notes where company_id = ${company_id} and debit_note_type = 'recive_size_beam_return' 
    and deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL
    select SUM(amount) as Amnount, SUM(after_TDS_amount) as GST_Amount, 'job_taka_bills' as Model FROM job_taka_bills where company_id = ${company_id} and deletedAt is NULL
    AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL 
    select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'job_rework_bill' as Model FROM job_rework_bill where company_id = ${company_id} and deletedAt is NULL 
    AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL 
    select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'sale_bills' as Model FROM sale_bills where company_id = ${company_id} and deletedAt is NULL AND 
    createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL 
    SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'sale_return' as Model from credit_notes where company_id = ${company_id} and credit_note_type = 'sale_return' 
    and deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL 
    select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'job_gray_sale_bill' as Model FROM job_gray_sale_bill where company_id = ${company_id} and deletedAt is null 
    AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL 
    select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'yarn_sale_bills' as Model FROM yarn_sale_bills where company_id = ${company_id} and deletedAt is null 
    AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL 
    SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'yarn_sale_return' as Model from credit_notes where company_id = ${company_id} and credit_note_type = 'yarn_sale_return' 
    and deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL 
    select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'beam_sale_bill' as Model FROM beam_sale_bill where company_id = ${company_id} 
    and deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL 
    SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'beam_sale_return' as Model from credit_notes where company_id = ${company_id} and credit_note_type = 'beam_sale_return' 
    and deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL 
    select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'job_work_bills' as Model FROM job_work_bills where company_id = ${company_id} and deletedAt is null AND 
    createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL 
    SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'credit_claim_discount' as Model from credit_notes where company_id = ${company_id} and 
    credit_note_type in ('discount', 'late') and deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION  ALL 
    SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'debit_claim_discount' as Model from debit_notes where company_id = ${company_id} and 
    debit_note_type in ('discount_note', 'claim_note') and deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    UNION ALL
    SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'general_purchase_entries' as Model from debit_notes 
    where company_id = ${company_id} and debit_note_type = 'genral_purchase_retrurn' AND deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}'
  `,  {
    type: models.sequelize.QueryTypes.SELECT,
    raw: true,
  })

  const generalPurchaseEntries = await models.sequelize.query(`
    SELECT sum(main_total) as Amount, SUM(grand_total) as GST_Amount , sub_head, supplier_id 
    from general_purchase_entries gpe where gpe.company_id = ${company_id}  and deletedAt is null AND createdAt BETWEEN '${startDate}' AND '${endDate}'
    group by supplier_id, sub_head 
    `, {
      type: models.sequelize.QueryTypes.SELECT, 
      raw: true
    }); 
  
  let general_purchase_supplier_id = [] ; 
  generalPurchaseEntries.map((element) => {
    general_purchase_supplier_id.push(element.supplier_id)
  })

  const generalPurchaseSupplierInformation = await models.supplier.findAll({
    where:{
      user_id: {
        [Op.in]: general_purchase_supplier_id
      } 
    }
  })
  
  const adminstraction_expense = await models.sequelize.query(`
    SELECT 
    ppn.particular_name AS model, 
    COALESCE(SUM(pa.amount), 0) AS total_amount, 
      is_withdraw as type 
    FROM passbook_particular_type ppn
    LEFT JOIN passbook_audit pa 
        ON ppn.particular_name = pa.particular_type
    WHERE ppn.company_id = ${company_id} OR ppn.company_id IS NULL 
    AND pa.deletedAt is null 
    AND pa.createdAt BETWEEN '${startDate}' AND '${endDate}'
    GROUP BY ppn.particular_name, pa.is_withdraw`, 
  {
    type: models.sequelize.QueryTypes.SELECT, 
    raw: true
  }) ; 


  res.status(200).json(new ApiResponse(200, {
    "data": profitLossData, 
    "adminstration_expense": adminstraction_expense, 
    generalPurchaseEntries: generalPurchaseEntries, 
    generalPurchaseSupplierInformation: generalPurchaseSupplierInformation
  }, "Account purchase report created successfully"));

})

const dashboardReport = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  const {startDate, endDate} = req.query ; 

  // Purchase related amount information 
  const purchaseCount = await models.sequelize.query(`
      select SUM(amount) as Amnount, SUM(after_TDS_amount) as GST_Amount, 'purchase_taka_bills' as Model, count(*) as total_count FROM purchase_taka_bills where company_id = ${company_id} AND deletedAt is null AND createdAt BETWEEN '${startDate}' AND  '${endDate}'
      UNION ALL 
      SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'yarn_bills' as Model, count(*) as total_count from yarn_bills where company_id = ${company_id} AND deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}'
      UNION ALL 
      select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'receive_size_beam_bill' as Model, count(*) as total_count FROM receive_size_beam_bill where company_id = ${company_id} AND deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}'
      UNION ALL 
      select SUM(main_total) as Amnount, SUM(grand_total) as GST_Amount, 'general_purchase_entries' as Model, count(*) as total_count
        from general_purchase_entries where company_id = ${company_id} AND deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}'
    `,  {
    type: models.sequelize.QueryTypes.SELECT,
    raw: true,
  }); 


  // Job related amount information 
  const jobCount  = await models.sequelize.query(`
    select SUM(amount) as Amnount, SUM(after_TDS_amount) as GST_Amount, 'job_taka_bills' as Model, count(*) as 
    total_count FROM job_taka_bills where company_id = ${company_id} AND deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}'
    UNION ALL 
    select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'job_taka_bills' as Model, count(*) as 
    total_count FROM job_rework_bill where company_id =${company_id} AND deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}'
  `,  {
    type: models.sequelize.QueryTypes.SELECT,
    raw: true,
  }); 

  // Sale related amount information 
  const saleCount  = await models.sequelize.query(`
    select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'sale_bills' as Model, count(*) as 
    total_count FROM sale_bills where company_id =${company_id} AND deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}'
    UNION ALL
    select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'job_gray_sale_bill' as Model, count(*) as 
    total_count FROM job_gray_sale_bill  where company_id =${company_id} AND deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}'
    UNION ALL 
    select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'job_work_bills' as Model , count(*) as 
    total_count  FROM job_work_bills where company_id =${company_id} AND deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}'
    UNION ALL 
    select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'beam_sale_bill' as Model , count(*) as 
    total_count  FROM beam_sale_bill where company_id =${company_id} AND deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}'
    UNION ALL 
    select SUM(amount) as Amnount, SUM(net_amount) as GST_Amount, 'yarn_sale_bills' as Model  , count(*) as 
    total_count FROM yarn_sale_bills where company_id =${company_id} AND deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}'
  `,  {
    type: models.sequelize.QueryTypes.SELECT,
    raw: true,
  }); 

  // Debit note and Credit note return related amount information 
  const credit_debite_note_return  = await models.sequelize.query(`
    SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'debit_note_return' as Modal, count(*) as 
    total_count  from debit_notes where company_id = ${company_id} and deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}'
    AND debit_note_type in ('yarn_return', 'recive_size_beam_return', 'purchase_return', 'genral_purchase_retrurn')
    UNION ALL
    SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'credit_note_return' as Modal, count(*) as 
    total_count  from credit_notes where company_id = ${company_id} and deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}' 
    AND credit_note_type in ('beam_sale_return', 'yarn_sale_return', 'sale_return')
  `,  {
    type: models.sequelize.QueryTypes.SELECT,
    raw: true,
  }); 

  // Credit note and Debit note amount related information 
  const credit_debit_note = await models.sequelize.query(`
    SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'debit_note' as Modal, count(*) as 
    total_count  from debit_notes where company_id = ${company_id} and deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}'
    AND debit_note_type not in ('yarn_return', 'recive_size_beam_return', 'purchase_return', 'genral_purchase_retrurn')
    UNION ALL 
    SELECT 0 as Amount, SUM(net_amount) as GST_Amount, 'credit_note' as Modal, count(*) as 
    total_count  from credit_notes where company_id = ${company_id} and deletedAt is null AND createdAt BETWEEN  '${startDate}' AND '${endDate}' 
    AND credit_note_type not in ('beam_sale_return', 'yarn_sale_return', 'sale_return')
  `,  {
    type: models.sequelize.QueryTypes.SELECT,
    raw: true,
  }); 

  // Particular count related information 
  const particular_count = await models.sequelize.query(`
    SELECT 
      ppn.particular_name AS model, 
      COALESCE(SUM(pa.amount), 0) AS total_amount
  FROM passbook_particular_type ppn
  LEFT JOIN passbook_audit pa 
      ON ppn.particular_name = pa.particular_type
  WHERE ppn.company_id = ${company_id} OR ppn.company_id IS NULL
  GROUP BY ppn.particular_name;
  `,  {
    type: models.sequelize.QueryTypes.SELECT,
    raw: true,
  }); 

  // Opening stock related information 
  const opening_stock_amount  = await models.sequelize.query(`
    SELECT *
    FROM company_opening_stock
    WHERE createdAt = (SELECT MAX(createdAt) FROM company_opening_stock) and company_id = ${company_id}
  `,  {
    type: models.sequelize.QueryTypes.SELECT,
    raw: true,
  }); 

  // Bill payment vocher realated information 
  const bill_payment_data = await models.sequelize.query(`
    SELECT count(*) as payment_count, sum(total_amount) as Total_amount, 'bill_payments' as Model from bill_payment_detail where company_id  = ${company_id} 
    and is_credited = 0 AND createdAt BETWEEN  '${startDate}' AND '${endDate}'  
  `,  {
    type: models.sequelize.QueryTypes.SELECT,
    raw: true,
  }); 

  // Sundry related bill payment information
  const sundry_bill_payment_data = await models.sequelize.query(`
    SELECT count(*) as payment_count, sum(total_amount) as Total_amount, 'sundry_bill_payments' as Model from bill_payment_detail where company_id  = ${company_id} 
    and is_credited = 1 AND createdAt BETWEEN  '${startDate}' AND '${endDate}'  
  `,  {
    type: models.sequelize.QueryTypes.SELECT,
    raw: true,
  }); 

  res.status(200).json(new ApiResponse(200, {
    "purchase": purchaseCount, 
    "job": jobCount, 
    "sale": saleCount , 
    "credit_debite_note_return": credit_debite_note_return, 
    "credit_debit_note": credit_debit_note, 
    "particular_count": particular_count, 
    "opening_stock": opening_stock_amount, 
    "bill_payment": bill_payment_data, 
    "sundry_bill_payment_data":sundry_bill_payment_data
  }, "Dashboard report fetch successfully"));
})


module.exports = {
  passbookStatement,
  passbookStatementList,
  updatePassbookStatement,
  cashbookStatement,
  cashbookStatementList,
  cashbookStatementById,
  createJournalVoucher,
  journalVoucherById,
  deleteJournalVoucher,
  journalVoucherList,
  getPassbookParticularTypeList,
  createPassbookParticularType,
  updatepassbookParticularType,
  createContractStatement,
  getLastPaymentVoucherNo,
  EMICalculator,
  revertPassbookStatement,
  revertCashbookStatement,
  getPendingBillListOfCompany,
  createAccountBill,
  getAccountBillById,
  listAccountBillStatements,
  listAccountBillPayments,
  updateCurrentOpening,
  createCreditNote,
  getLastDebitNoteNumber,
  creditNoteById,
  creditNoteList,
  createDebitNote,
  getLastCreditNoteNumber,
  getChallanNoList,
  emiAccountList,
  getBillForDebitNoteDropDown,
  deleteEMIAccount,
  debitNoteList,
  accountSaleReport,
  passbookCashbookReport,
  turnoverReport,
  monthlyTransactionReport,
  gstr1Report,
  gstr2Report,
  gstr3BReportSaleSummary,
  gstr3BReportSaleReturnSummary,
  gstr3BReportPurchaseSummary,
  gstr3BReportPurchaseReturnSummary,
  createLiveStockOpeningReport,
  getLiveStockOpeningReport,
  getLiveStockOpeningReport,
  getLiveStockCurrentReport,
  createLiveStockCurrentReport,
  accountPurchaseReport,
  debiterSundryReport,
  crediterSundryReport,
  profitAndLossReport,
  generateSalaryReportWorkBasis,
  generateSalaryReportAdvanced,
  getSalaryReportAdvancedList,
  generateSalaryReport,
  createSalaryReportComponent,
  savePaidSalaryReport,
  deleteSalaryReportAdvanced,
  deleteCreditNote,
  deleteDebitNote,
  getBillForCreditNoteDropDown,
  getSalaryReportWorkBasisList,
  updateCreditNote,
  updateDebitNote,
  debiterSundryInterestReport,
  debitNoteById,
  updateCashbookStatement,
  deleteCashbookStatement,
  deletePassbookStatement,
  generateLedgerReport,
  generateParticularLedgerReport,
  generateCostPerMeterReport,
  confirmCostPerMeterReport,
  deleteSalaryReportComponent,
  gstConfirmReportForGSTR1,
  gstr1ReportGetConfirmBill, 
  gstr2ReportGetConfirmBill, 
  gstConfirmReportForGSTR2,
  profiteLossReport, 
  dashboardReport
};




// GSTR-1 Report ==== Check Data accordingly.

// # B2B Invoices

// . All Sale bill coming inside this based on date and company selection

// # Debit Note / Credit Note

// . All sale bill related credit note and debit note right now purchase return ni pan aave che check that . We can used model name for filter

// HSN Wise summary

// . All sale bill ehere we have hsn number in challan creation means je bill sathe hsn code connected che te aavse

// . Debit note / Credit not

// === All credit note of other type

// === If debit note ma particular other type sale module in hase to te aavse

// === After that from above bill ma koy debite note and credit note hase to te aavse

// SELECT sb.id AS bill_id,
//        sb.invoice_no AS bill_number,
//        sb.amount AS amount,
//        sb.net_amount AS net_amount,
//        sb.bill_date AS bill_date,
//        sb.due_date AS due_date,
//        0 AS tds,
//        bp.part_payment AS part_payment,
//        bp.tds AS bp_tds,
//        bp.less_percentage AS less_percentage,
//        bp.plus_percentage AS plus_percentage,
//        'beam_sale_bill' AS model,
//        sb.paid_amount
// FROM beam_sale_bill sb
// JOIN beam_sale bs ON bs.id = sb.beam_sale_id
// LEFT JOIN bill_payments bp ON sb.id = bp.bill_id
//   AND bp.createdAt = (
//       SELECT MAX(createdAt)
//       FROM bill_payments
//       WHERE bill_id = sb.id AND deletedAt IS NULL
//       AND model = 'beam_sale_bill'
//   )
// WHERE bs.supplier_id = ${supplier_id}
// AND sb.deletedAt IS NULL
// AND bs.deletedAt IS NULL
// AND bs.is_paid = 0
// AND sb.company_id=${company_id}

// UNION ALL