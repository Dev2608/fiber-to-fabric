const catchAsync = require("../../utils/catchAsync");
const models = require("../../models");
const permissionController = require("../permission.controller");
const {
  jobService,
  permissionService,
  yarnStockCompanyService,
  qualityMasterService,
  userService,
  vehicleService,
  orderMasterService,
  saleService,
  accountService,
} = require("../../services");
const { ApiResponse } = require("../../utils/apiResponse");
const pagination = require("../../utils/pagination");
const Joi = require("joi");
const ApiError = require("../../utils/apiError");
const { Op, where, literal } = require("sequelize");
const { user_role_id } = require("../../constants/user_role");
const { createDateRange } = require("../../utils/fromAndToParser");
const {
  CREDIT_NOTE_TYPE,
  INHOUSE_PRODUCTION_STATUS,
} = require("../../constants/vars");
const {
  calculateFinalNetAmount,
} = require("../../utils/billAmountCalculation");

const createYarnSale = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-sale",
    opration: "create",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to create yarn sale");
  }

  const yarnSaleSchema = Joi.object({
    supplier_id: Joi.number().integer().positive().required(),
    vehicle_id: Joi.number().integer().positive().required(),
    yarn_company_id: Joi.number().integer().positive().required(),
    cartoon: Joi.number().integer().positive().required(),
    kg: Joi.number().required(),
    challan_no: Joi.string().required(),
    pending_kg: Joi.number().required(),
    createdAt: Joi.date().optional(),
  });

  const { error, value } = yarnSaleSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error);
  }

  if (value.kg <= 0) {
    throw new ApiError(400, "Kg must be greater than 0");
  }

  if (value.supplier_id) {
    const exist = await userService.findOneUser({
      where: {
        id: value.supplier_id,
        company_id,
      },
    });

    if (!exist) {
      throw new ApiError(400, "Supplier not found");
    }
  }

  if (value.vehicle_id) {
    const exist = await userService.findOneUser({
      where: {
        id: value.vehicle_id,
        company_id,
      },
    });

    if (!exist) {
      throw new ApiError(400, "vehicle not found");
    }
  }

  if (value.yarn_company_id) {
    const exist = await yarnStockCompanyService.findOneYarnCompany({
      where: {
        id: value.yarn_company_id,
        company_id,
      },
    });

    if (!exist) {
      throw new ApiError(400, "yarn company not found");
    }
  }

  const t = await models.sequelize.transaction();

  const yarnSale = await saleService.createYarnSale(
    { ...value, created_by: user_id, company_id },
    t
  );

  const yarnReportRes = await yarnStockCompanyService.updateYarnStockReport(
    {
      current_stock: value.pending_kg,
    },
    {
      where: {
        yarn_company_id: value.yarn_company_id,
      },
    },
    t
  );

  await t.commit();

  res.locals.message = "Yarn sale created successfully";
  return res
    .status(200)
    .json(new ApiResponse(200, yarnSale, "Yarn sale created successfully"));
});

const updateYarnSale = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-sale",
    opration: "create",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to create yarn sale");
  }

  const yarnSaleSchema = Joi.object({
    cartoon: Joi.number().integer().positive().required(),
    kg: Joi.number().required(),
    pending_kg: Joi.number().required(),
  });

  const { error, value } = yarnSaleSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error);
  }

  if (value.kg <= 0) {
    throw new ApiError(400, "Kg must be greater than 0");
  }

  if (value.supplier_id) {
    const exist = await userService.findOneUser({
      where: {
        id: value.supplier_id,
        company_id,
      },
    });

    if (!exist) {
      throw new ApiError(400, "Supplier not found");
    }
  }

  if (value.vehicle_id) {
    const exist = await userService.findOneUser({
      where: {
        id: value.vehicle_id,
        company_id,
      },
    });

    if (!exist) {
      throw new ApiError(400, "vehicle not found");
    }
  }

  const t = await models.sequelize.transaction();

  const yarnSale = await saleService.updateYarnSale(
    { ...value },
    { where: { id: req.params.id } },
    t
  );

  if (value.pending_kg) {
    const yarnReportRes = await yarnStockCompanyService.updateYarnStockReport(
      {
        current_stock: value.pending_kg,
      },
      {
        where: {
          yarn_company_id: yarnSale.yarn_company_id,
        },
      },
      t
    );
  }

  await t.commit();

  res.locals.message = "Yarn sale update successfully";
  return res
    .status(200)
    .json(new ApiResponse(200, "Yarn sale update successfully", yarnSale));
});

const getYarnSaleList = catchAsync(async (req, res) => {
  let {
    page = 0,
    pageSize = 10,
    yarn_company_id,
    supplier_name,
    vehicle_id,
    sortOn,
    sortOrder,
    company_id,
    bill_status,
    is_paid,
    bill_id,
    bill_listing,
  } = req.query;

  let condition = req.condition;
  let supplierCondition = {};

  if (yarn_company_id) {
    condition.yarn_company_id = yarn_company_id;
  }

  if (supplier_name) {
    supplierCondition.supplier_name = supplier_name;
  }

  if (vehicle_id) {
    condition.vehicle_id = vehicle_id;
  }

  if (bill_status) {
    condition.bill_status = bill_status;
  }

  const billCondition = {};

  if (is_paid) {
    billCondition.is_paid = is_paid;
  }

  if (bill_id) {
    billCondition.id = bill_id;
  }

  sortOn = sortOn ? sortOn : "id";
  sortOrder = sortOrder ? sortOrder : "DESC";

  let query = {
    where: condition,
    include: [
      {
        model: models.supplier,
        where: supplierCondition,
        include: [
          {
            model: models.users,
            required: true,
          },
        ],
        required: true,
      },
      {
        model: models.users,
        as: "vehicle",
        include: {
          model: models.vehicles,
          required: true,
        },
        required: false,
      },
      {
        model: models.yarn_stock_company,
        required: true,
      },
      {
        model: models.users,
        required: true,
      },
      {
        model: models.yarn_sale_bills,
        where: billCondition,
        required: is_paid || bill_id ? true : bill_listing ? true : false,
      },
      {
        model: models.job_yarn_sale_return,
        required: false,
        include: {
          model: models.credit_notes,
          required: false,
        },
      },
    ],
  };

  const rows = await saleService.getYarnSaleList({
    ...query,
    order: [[sortOn, sortOrder]],
  });
  const count = await saleService.countYarnSales(query);

  let startIndex = page * pageSize;
  let lastIndex = startIndex + pageSize;
  let list = rows.slice(startIndex, lastIndex);

  let { total_bill_kgs, total_bill_amount } = rows.reduce(
    (acc, row) => {
      acc.total_bill_kgs += Number(row.kg);
      if (row.yarn_sale_bill) {
        acc.total_bill_amount += Number(row.yarn_sale_bill.amount);
      }
      return acc;
    },
    { total_bill_kgs: 0, total_bill_amount: 0 }
  );

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { list, count, total_bill_kgs, total_bill_amount },
        "Yarn sales found successfully"
      )
    );
});

const getYarnSaleById = catchAsync(async (req, res) => {
  const yarn_sale_id = req.params.id;

  const yarnSale = await saleService.getYarnSaleById({
    where: {
      id: req.params.id,
    },
    include: [
      {
        model: models.supplier,
        required: true,
      },
      {
        model: models.users,
        as: "vehicle",
        required: true,
        include: {
          model: models.vehicles,
        },
      },
      {
        model: models.yarn_stock_company,
        required: true,
      },
      {
        model: models.users,
        required: true,
      },
    ],
  });

  if (!yarnSale) {
    throw new ApiError(404, "Yarn sale not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, yarnSale, "Yarn sale found successfully"));
});

const getLastYarnSaleChallanNo = catchAsync(async (req, res) => {
  const lastChallanNo = await models.yarn_sales.findOne({
    where: {
      company_id: req.query.company_id,
    },
    order: [["id", "DESC"]],
    attributes: ["challan_no"],
  });
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        lastChallanNo?.challan_no ?? 0,
        "Last yarn sale challan no found successfully"
      )
    );
});

const createYarnSaleReturn = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-sale",
    opration: "update",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(
      403,
      "You don't have permission to create yarn sale return"
    );
  }

  const yarnRetrunSchema = Joi.object({
    yarn_sale_id: Joi.number().required(),
    cartoons: Joi.number().required(),
    kg: Joi.number().required(),
  });

  const { error } = yarnRetrunSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error);
  }

  const yarn_sale = await models.yarn_sales.findOne({
    where: {
      id: req.body.yarn_sale_id,
    },
    include: [
      {
        model: models.yarn_sale_bills,
      },
    ],
  });

  if (!yarn_sale) {
    throw new ApiError(404, "Yarn sale not found");
  }

  if (yarn_sale.is_return) {
    throw new ApiError(400, "Yarn sale already return");
  }

  const yarnSale = await models.job_yarn_sale_return.create({
    ...req.body,
    company_id,
    created_by: user_id,
  });

  await models.yarn_sales.update(
    {
      is_return: true,
    },
    {
      where: {
        id: yarn_sale.id,
      },
    }
  );

  const yarn_sale_bill = yarn_sale?.yarn_sale_bill;

  const total_taka = req.body.cartoons;
  const total_meter = req.body.kg;

  const rate = yarn_sale_bill.rate;

  const amount = total_meter * rate;

  const SGST_value = yarn_sale_bill.SGST_value;
  const CGST_value = yarn_sale_bill.CGST_value;
  const IGST_value = yarn_sale_bill.IGST_value;

  // const SGST_amount = (amount * SGST_value)/100
  // const CGST_amount = (amount * CGST_value)/100
  // const IGST_amount = (amount * IGST_value)/100

  const billReturnInfo = calculateFinalNetAmount(
    amount,
    SGST_value,
    CGST_value,
    IGST_value,
    0,
    0
  );

  // const billReturnInfo = calculateFinalNetAmount(
  //     amount,
  //     SGST_value,
  //     CGST_value,
  //     IGST_value,

  // )

  // Step 4: Calculate the round-off value
  //   const roundedNetAmount = Math.round(finalNetAmount);
  //   const roundOffValue = (roundedNetAmount - finalNetAmount).toFixed(2); // Difference between rounded and actual amount

  // create credit note here.......
  const creditNoteNumber = await accountService.getLastCreditNoteNumber(
    company_id
  );

  const creditNoteObject = {
    company_id,
    created_by: user_id,
    credit_note_number: creditNoteNumber,
    credit_note_type: CREDIT_NOTE_TYPE.YARN_SALE_RETURN,
    bill_id: yarn_sale_bill.id,
    model: "yarn_sale_bills",
    yarn_sale_challan_id: yarn_sale.id,
    yarn_sale_retrun_id: yarnSale.id,
    quality_id: null,
    gray_order_id: null,
    party_id: null,
    supplier_id: yarn_sale.supplier_id,
    sale_return_id: null,
    hsn_no: null,
    total_taka: total_taka,
    total_meter: total_meter,
    quantity: null,
    amount,
    net_amount: billReturnInfo?.roundedNetAmount,
    round_off_amount: billReturnInfo?.roundOffValue,
    net_rate: Number(yarn_sale_bill.rate) || 0,
    rate: null,
    tcs_value: null,
    tcs_amount: null,
    invoice_no: yarn_sale_bill.invoice_no,
    particular_name: "Yarn sale return",
    extra_tex_value: null,
    extra_tex_amount: null,
    SGST_value: yarn_sale_bill.SGST_value,
    SGST_amount: billReturnInfo?.sgstAmount,
    CGST_value: yarn_sale_bill.CGST_value,
    CGST_amount: billReturnInfo?.cgstAmount,
    IGST_value: yarn_sale_bill.IGST_value,
    IGST_amount: billReturnInfo?.igstAmount,
    discount_value: yarn_sale_bill.discount_value,
    discount_amount: yarn_sale_bill.discount_amount,
    yarn_company_id: yarn_sale.yarn_company_id,
  };

  await models.credit_notes.create(creditNoteObject);

  return res
    .status(200)
    .json(
      new ApiResponse(200, yarnSale, "Yarn sale return created successfully")
    );
});

const deleteYarnSale = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-sale",
    opration: "delete",
    user_id: req.user.id,
    company_id: req.query.company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to delete yarn sale");
  }

  const yarnSale = await saleService.getYarnSaleById({
    where: {
      id: req.params.id,
    },
  });

  const YarnStockReport = await yarnStockCompanyService.findOneYarnStockReport({
    where: {
      yarn_company_id: yarnSale.yarn_company_id,
    },
  });

  await yarnStockCompanyService.updateYarnStockReport(
    {
      current_stock: YarnStockReport.current_stock + yarnSale.kg,
    },
    {
      where: {
        yarn_company_id: yarnSale.yarn_company_id,
      },
    },
    t
  );

  await saleService.deleteYarnSale({ where: { id: req.params.id } }, t);

  await t.commit();

  res.locals.message = "Yarn sale deleted successfully";
  return res
    .status(200)
    .json(new ApiResponse(200, "Yarn sale deleted successfully"));
});

const createYarnSaleBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const { bill_id } = req.query;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn_sale_bill",
    opration: "create",
    user_id,
    company_id,
  });
  if (!permission) {
    throw new ApiError(
      403,
      "You don't have permission to create yarn sale bill"
    );
  }

  const yarnBillsSchema = Joi.object({
    E_way_bill_no: Joi.string().required(),
    invoice_no: Joi.string().required(),
    bill_date: Joi.date().required(),
    due_date: Joi.date().required(),
    yarn_sale_id: Joi.number().integer().positive().required(),
    discount_value: Joi.number().precision(2).required(), // Added precision
    discount_amount: Joi.number().precision(2).required(), // Added precision
    SGST_value: Joi.number().precision(2).required(), // Added precision
    SGST_amount: Joi.number().precision(2).required(), // Added precision
    CGST_value: Joi.number().precision(2).required(), // Added precision
    CGST_amount: Joi.number().precision(2).required(), // Added precision
    IGST_value: Joi.number().precision(2).required(), // Added precision
    IGST_amount: Joi.number().precision(2).required(), // Added precision
    round_off_amount: Joi.number().precision(2).required(), // Added precision
    net_amount: Joi.number().precision(2).required(), // Added precision
    net_rate: Joi.number().precision(2).required(), // Added precision
    amount: Joi.number().required(),
    rate: Joi.number().required(),
  });

  const { error, value } = yarnBillsSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  const isBillExistWithSameSaleId = await models.yarn_sale_bills.findOne({
    where: {
      yarn_sale_id: value.yarn_sale_id,
      company_id,
    },
  });

  if (isBillExistWithSameSaleId) {
    throw new ApiError(401, "yarn sale bill already exist");
  }

  const is_calculation_correct =
    await saleService.validateYarnSaleBillCalucation(value);

  let challanCondition = { yarn_sale_id: value.yarn_sale_id, company_id };

  if (bill_id) {
    challanCondition = { id: bill_id, company_id };
  }

  if (!bill_id && value.invoice_no) {
    const sameInvoiceYarnBill = await models.yarn_sale_bills.findOne({
      where: { invoice_no: value.invoice_no, company_id },
    });
    if (sameInvoiceYarnBill) {
      throw new ApiError(401, "invoice no already exist");
    }
  }

  const challan = await saleService.findOneYarnSaleBill({
    where: challanCondition,
  });

  const t = await await models.sequelize.transaction();

  let yarnJobTakaBill;
  if (!challan) {
    yarnJobTakaBill = await saleService.createYarnSaleBill(
      {
        ...value,
        created_by: user_id,
        company_id,
      },
      t
    );

    if (value.yarn_sale_id && yarnJobTakaBill) {
      const yarnChallan = await saleService.updateYarnSale(
        { bill_status: "confirmed" },
        {
          where: {
            id: value.yarn_sale_id,
          },
        },
        t
      );
    }
  } else {
    yarnJobTakaBill = await saleService.updateYarnSaleBill(
      {
        ...value,
        created_by: user_id,
        company_id,
      },
      { where: challanCondition },
      t
    );
  }

  if (!yarnJobTakaBill) {
    throw new ApiError(401, "yarn sales not created");
  }

  await t.commit();
  let message = bill_id
    ? "yarn sale bill updated successfully"
    : "yarn sale bill created successfully";
  res.locals.message = message;
  res.status(200).json(new ApiResponse(200, { yarnJobTakaBill }, message));
});

const createYarnSaleManuallyBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn_sale_bill",
    opration: "create",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(
      403,
      "You don't have permission to create yarn sale bill"
    );
  }

  const yarnBillsSchema = Joi.object({
    E_way_bill_no: Joi.string().required(),
    invoice_no: Joi.string().required(),
    bill_date: Joi.date().required(),
    due_date: Joi.date().required(),
    discount_value: Joi.number().precision(2).required(),
    discount_amount: Joi.number().precision(2).required(),
    SGST_value: Joi.number().precision(2).required(),
    SGST_amount: Joi.number().precision(2).required(),
    CGST_value: Joi.number().precision(2).required(),
    CGST_amount: Joi.number().precision(2).required(),
    IGST_value: Joi.number().precision(2).required(),
    IGST_amount: Joi.number().precision(2).required(),
    round_off_amount: Joi.number().precision(2).required(),
    net_amount: Joi.number().precision(2).required(),
    net_rate: Joi.number().precision(2).required(),
    amount: Joi.number().required(),
    rate: Joi.number().required(),
    supplier_id: Joi.number().required(),
    yarn_company_id: Joi.number().required(),
    total_cartoon: Joi.number().required(),
    total_kg: Joi.number().required(),
  });

  const { error, value } = yarnBillsSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  // Check for yarn sale challan already exists or not
  const isChallanExists = await models.yarn_sales.findOne({
    where: {
      company_id: company_id,
      challan_no: value.invoice_no,
    },
  });

  if (isChallanExists) {
    throw new ApiError(
      401,
      "Yarn sale challan already exists with this challan number"
    );
  }

  // Check for yarn sale bill already exists or not
  const isBillExists = await models.yarn_sale_bills.findOne({
    where: {
      company_id: company_id,
      invoice_no: value.invoice_no,
    },
  });

  if (isBillExists) {
    throw new ApiError(
      401,
      "Yarn sale bill already exists with this bill number"
    );
  }

  const t = await models.sequelize.transaction();

  // Creeate Yarn sale challan
  const yarnSaleChallan = await saleService.createYarnSale(
    {
      supplier_id: value.supplier_id,
      yarn_company_id: value.yarn_company_id,
      challan_no: value.invoice_no,
      company_id: company_id,
      created_by: user_id,
      cartoon: value.total_cartoon,
      kg: value.total_kg,
      is_manually: true,
      bill_status: "confirmed",
      createdAt: value.bill_date,
    },
    t
  );

  // Create Yarn sale blll
  const yarnSaleBill = await saleService.createYarnSaleBill(
    {
      yarn_sale_id: yarnSaleChallan.id,
      E_way_bill_no: value.E_way_bill_no,
      invoice_no: value.E_way_bill_no,
      bill_date: value.bill_date,
      due_date: value.due_date,
      discount_value: 0,
      discount_amount: 0,
      SGST_value: value.SGST_value,
      SGST_amount: value.SGST_amount,
      CGST_value: value.CGST_value,
      CGST_amount: value.CGST_amount,
      IGST_amount: value.IGST_amount,
      IGST_value: value.IGST_value,
      round_off_amount: value.round_off_amount,
      net_amount: value.net_amount,
      net_rate: value.net_rate,
      created_by: user_id,
      amount: value.amount,
      rate: value.rate,
      is_manually: true,
      company_id: company_id,
      created_by: user_id,
    },
    t
  );

  await t.commit();

  let message = "Yarn sale bill & challan created successfully";
  res.locals.message = message;
  res.status(200).json(new ApiResponse(200, { yarnSaleBill }, message));
});

const getYarnSaleByIdBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const yarnSaleBill = await saleService.findOneYarnSaleBill({
    where: {
      yarn_sale_id: req.params.id,
      company_id,
    },
    include: [
      {
        model: models.yarn_sales,
      },
    ],
  });
  res
    .status(200)
    .json(
      new ApiResponse(200, yarnSaleBill, "yarn sale bill fetched successfully")
    );
});

const getYarnSaleListBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  let {
    page,
    pageSize,
    supplier_name,
    fromDate,
    toDate,
    sortOn,
    sortOrder,
    is_paid,
  } = req.query;

  let billCondition = req.condition;

  if (sortOn && sortOrder) {
    sortOn = sortOn;
    sortOrder = sortOrder;
  } else {
    sortOn = "id";
    sortOrder = "DESC";
  }

  if (fromDate && toDate) {
    fromDate = moment(fromDate).format("YYYY-MM-DD");
    toDate = moment(toDate).format("YYYY-MM-DD");
    billCondition = {
      ...billCondition,
      bill_date: createDateRange(fromDate, toDate),
    };
  }

  if (is_paid) {
    billCondition.is_paid = is_paid;
  }
  let supplierCondition = {};

  if (supplier_name) {
    supplierCondition = {
      supplier_name: {
        [Op.like]: `%${supplier_name}%`,
      },
    };
  }

  const query = {
    where: {
      ...billCondition,
    },
    include: [
      {
        model: models.yarn_sales,
        include: [
          {
            model: models.supplier,
            where: supplierCondition,
            required: true,
          },
        ],
        required: true,
      },
    ],
  };

  const yarnSaleBill = await saleService.findAllYarnSaleBill(
    pagination(
      { ...query, order: [[sortOn, sortOrder]] },
      {
        page,
        pageSize,
      }
    )
  );

  const count = await saleService.countYarnSaleBill(query);
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { yarnSaleBill, count },
        "yarn sale bill fetched successfully"
      )
    );
});

const createJobWork = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const { company_id } = req.query;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "job-work",
    opration: "create",
    user_id: user_id,
    company_id: company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to create job work");
  }

  const jobWorkSchema = Joi.object({
    supplier_id: Joi.number().integer().positive().required(),
    challan_no: Joi.string().required(),
    vehicle_id: Joi.number().required(),
    hsn_no: Joi.string().required(),
    quantity: Joi.number().required(),
    kg: Joi.number().required(),
    notes: Joi.string().required(),
    yarn_company_id: Joi.number().integer().positive().required(),
    createdAt: Joi.date().required(),
    is_gray: Joi.boolean().required(),
  });

  const { value, error } = jobWorkSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error.message);
  }

  if (
    value.challan_no &&
    (await models.job_works.findOne({
      where: { challan_no: value.challan_no, company_id },
    }))
  ) {
    throw new ApiError(400, "challan no already exist");
  }
  if (value.supplier_id) {
    const exist = await userService.findOneUser({
      where: {
        id: value.supplier_id,
        company_id,
      },
    });

    if (!exist) {
      throw new ApiError(400, "Supplier not found");
    }
  }

  if (value.vehicle_id) {
    const exist = await userService.findOneUser({
      where: {
        id: value.vehicle_id,
        company_id,
      },
    });

    if (!exist) {
      throw new ApiError(400, "vehicle not found");
    }
  }

  if (value.yarn_company_id) {
    const exist = await yarnStockCompanyService.findOneYarnCompany({
      where: {
        id: value.yarn_company_id,
        company_id,
      },
    });

    if (!exist) {
      throw new ApiError(400, "yarn company not found");
    }
  }

  const t = await models.sequelize.transaction();

  const jobWork = await saleService.createJobWork(
    { ...value, company_id, created_by: user_id },
    t
  );

  await t.commit();

  res.locals.message = "Job work created successfully";
  return res
    .status(200)
    .json(new ApiResponse(200, jobWork, "Job work created successfully"));
});

const updateJobWork = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const { company_id } = req.query;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "job-work",
    opration: "update",
    user_id: user_id,
    company_id: company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to create job work");
  }

  const jobWorkSchema = Joi.object({
    supplier_id: Joi.number().integer().positive().optional(),
    challan_no: Joi.string().optional(),
    vehicle_id: Joi.number().optional(),
    hsn_no: Joi.string().optional(),
    quantity: Joi.number().optional(),
    kg: Joi.number().optional(),
    notes: Joi.string().optional(),
    yarn_company_id: Joi.number().integer().positive().optional(),
    createdAt: Joi.date().optional(),
    is_gray: Joi.boolean().optional(),
  });

  const { value, error } = jobWorkSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error.message);
  }

  if (value.supplier_id) {
    const exist = await userService.findOneUser({
      where: {
        id: value.supplier_id,
        company_id,
      },
    });

    if (!exist) {
      throw new ApiError(400, "Supplier not found");
    }
  }

  if (value.vehicle_id) {
    const exist = await userService.findOneUser({
      where: {
        id: value.vehicle_id,
        company_id,
      },
    });

    if (!exist) {
      throw new ApiError(400, "vehicle not found");
    }
  }

  if (value.yarn_company_id) {
    const exist = await yarnStockCompanyService.findOneYarnCompany({
      where: {
        id: value.yarn_company_id,
        company_id,
      },
    });

    if (!exist) {
      throw new ApiError(400, "yarn company not found");
    }
  }

  const t = await models.sequelize.transaction();

  const jobWork = await saleService.updateJobWork(
    { ...value },
    { where: { id: req.params.id } },
    t
  );

  await t.commit();

  res.locals.message = "Job work updated successfully";
  return res
    .status(200)
    .json(new ApiResponse(200, jobWork, "Job work updated successfully"));
});

const getJobWorkList = catchAsync(async (req, res) => {
  let {
    page = 0,
    pageSize = 10,
    yarn_company_id,
    supplier_name,
    vehicle_id,
    sortOn,
    sortOrder,
    bill_status,
    is_gray,
    bill_id,
    bill_number,
    payment_status,
    bill_listing,
  } = req.query;

  let condition = req.condition;
  let supplierCondition = {};
  let bill_condition = {};

  if (yarn_company_id) {
    condition.yarn_company_id = yarn_company_id;
  }

  if (supplier_name) {
    supplierCondition.supplier_name = supplier_name;
  }

  if (vehicle_id) {
    condition.vehicle_id = vehicle_id;
  }

  if (bill_status) {
    condition.bill_status = bill_status;
  }

  if (is_gray) {
    condition.is_gray = is_gray;
  }

  if (bill_id) {
    bill_condition.id = bill_id;
  }

  if (bill_number) {
    bill_condition.invoice_no = {
      [Op.like]: `%${bill_number}%`,
    };
  }

  if (payment_status) {
    bill_condition.is_paid = payment_status;
  }

  sortOn = sortOn ? sortOn : "id";
  sortOrder = sortOrder ? sortOrder : "DESC";

  let query = {
    where: condition,
    include: [
      {
        model: models.supplier,
        where: supplierCondition,
        include: {
          model: models.users,
        },
        required: true,
      },
      {
        model: models.users,
        as: "vehicle",
        include: {
          model: models.vehicles,
          required: true,
        },
        required: true,
      },
      {
        model: models.yarn_stock_company,
        required: true,
      },
      {
        model: models.users,
        required: true,
      },
      {
        model: models.job_work_bills,
        where: bill_condition,
        required: bill_id ? true : bill_listing ? true : false,
      },
    ],
    distinct: true,
  };

  const rows = await saleService.getJobWorkList({
    ...query,
    order: [[sortOn, sortOrder]],
  });
  let startIndex = page * pageSize;
  let endIndex = startIndex + pageSize;

  let list = rows.slice(startIndex, endIndex);

  let { total_kg, total_amount } = rows.reduce(
    (acc, curr) => {
      acc.total_kg += Number(curr.kg);

      if (curr.job_work_bill) {
        acc.total_amount += Number(curr.job_work_bill.amount);
      }

      return acc;
    },
    {
      total_kg: 0,
      total_amount: 0,
    }
  );

  const count = await saleService.countJobWorks(query);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { list, count, total_kg, total_amount },
        "Yarn sales found successfully"
      )
    );
});
const getJobWorkById = catchAsync(async (req, res) => {
  const { company_id } = req.query;

  let query = {
    where: {
      company_id,
      id: req.params.id,
    },
    include: [
      {
        model: models.supplier,
        required: true,
      },
      {
        model: models.users,
        as: "vehicle",
        required: true,
        include: {
          model: models.vehicles,
          required: true,
        },
      },
      {
        model: models.yarn_stock_company,
        required: true,
      },
      {
        model: models.users,
        required: true,
      },
    ],
  };

  const jobWork = await saleService.getJobWorkById(query);

  res
    .status(200)
    .json(new ApiResponse(200, jobWork, "Yarn sale found successfully"));
});

const deleteJobWork = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "job-work",
    opration: "delete",
    user_id: user_id,
    company_id: company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to delete job work");
  }

  const t = await models.sequelize.transaction();
  await saleService.deleteJobWork({ where: { id: req.params.id } }, t);
  await t.commit();

  res.locals.message = "Job work deleted successfully";
  return res
    .status(200)
    .json(new ApiResponse(200, null, "Job work deleted successfully"));
});

const createBeamSale = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "beam-sale",
    opration: "create",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to create beam sale");
  }

  const beamSaleSchema = Joi.object({
    supplier_id: Joi.number().integer().positive().required(),
    vehicle_id: Joi.number().integer().positive().required(),
    challan_no: Joi.string().required(),
    machine_name: Joi.string().required(),
    beam_type: Joi.string().required(),
    quality_id: Joi.number().integer().positive().required(),
    enter_weight: Joi.number().required(),
    total_meter: Joi.number().required(),
    beam_load_ids: Joi.array().items(
      Joi.object({
        id: Joi.number().integer().positive().required(),
        weight: Joi.number().required(),
      })
    ),
    inhouse_warp_ids: Joi.array().items(
      Joi.number().integer().positive().required()
    ),
  });

  const { error, value } = beamSaleSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error);
  }

  if (value.quality_id) {
    const quality = await models.inhouse_quality.findOne({
      where: {
        id: value.quality_id,
      },
    });

    if (!quality) {
      throw new ApiError(404, "Quality not found");
    }
  }

  if (value.supplier_id) {
    const supplier = await models.supplier.findOne({
      where: {
        user_id: value.supplier_id,
      },
    });

    if (!supplier) {
      throw new ApiError(404, "Supplier not found");
    }
  }

  if (value.vehicle_id) {
    const vehicle = await models.vehicles.findOne({
      where: {
        user_id: value.vehicle_id,
      },
    });

    if (!vehicle) {
      throw new ApiError(404, "Vehicle not found");
    }
  }

  const beamSale = await models.beam_sale.create({
    ...value,
    company_id,
    created_by: user_id,
  });

  const beamSaleWrapDetail = await models.beam_sale_detail.bulkCreate(
    value.beam_load_ids.map((value) => ({
      beam_load_id: value.id,
      weight: value.weight,
      beam_sale_id: beamSale.id,
    }))
  );
  const beamSaleDetail = await models.beam_sale_warp_deniers.bulkCreate(
    value.inhouse_warp_ids.map((inhouse_warp_id) => ({
      inhouse_warp_id,
      beam_sale_id: beamSale.id,
    }))
  );

  await models.loaded_beams.update(
    { status: "sale" },
    { where: { id: value.beam_load_ids.map((x) => x.id) } }
  );
  res.locals.message = "Beam sale created successfully";
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { beamSale, beamSaleWrapDetail, beamSaleDetail },
        "Job beam sent created successfully"
      )
    );
});

const updateBeamSale = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const beam_sale_id = req.params.id;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "beam-sale",
    opration: "update",
    user_id,
    company_id,
  });
  if (!permission) {
    throw new ApiError(403, "You don't have permission to update job bill");
  }

  const jobBeamSentSchema = Joi.object({
    beam_load_ids: Joi.array()
      .items(
        Joi.object({
          id: Joi.number().integer().positive().required(),
          weight: Joi.number().required(),
        })
      )
      .optional(),
    inhouse_warp_ids: Joi.array()
      .items(Joi.number().integer().positive().required())
      .optional(),
    enter_weight: Joi.number().optional(),
    total_meter: Joi.number().optional(),
  }).unknown(true);

  const { error, value } = jobBeamSentSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  const beamSaleDetail = await models.beam_sale.findOne({
    where: {
      id: beam_sale_id,
    },
    include: [
      {
        model: models.beam_sale_detail,
      },
    ],
  });

  if (!beamSaleDetail) {
    throw new ApiError(404, "Job beam sent not found");
  }

  let status =
    beamSaleDetail.beam_type === "pasarela(primary)"
      ? "pasarela"
      : "non-pasarela";

  if (value.vehicle_id) {
    const vehicle = await models.vehicles.findOne({
      where: {
        user_id: value.vehicle_id,
      },
    });

    if (!vehicle) {
      throw new ApiError(404, "Vehicle not found");
    }
  }

  if (value.beam_load_ids) {
    await models.loaded_beams.update(
      { status },
      {
        where: {
          id: beamSaleDetail.beam_sale_details.map((d) => d.beam_load_id),
        },
      }
    );
    await models.beam_sale_detail.destroy({
      where: {
        beam_sale_id,
      },
    });
    const jobBeamSentDetail = await models.beam_sale_detail.bulkCreate(
      value.beam_load_ids.map((value) => ({
        beam_load_id: value.id,
        weight: value.weight,
        beam_sale_id: beam_sale_id,
      }))
    );
    // todo
    await models.loaded_beams.update(
      { status: "sale" },
      { where: { id: value.beam_load_ids.map((d) => d.id) } }
    );
  }

  if (value.inhouse_warp_ids) {
    await models.beam_sale_warp_deniers.destroy({
      where: {
        beam_sale_id,
      },
    });
    const jobBeamSentWarpDeniers =
      await models.beam_sale_warp_deniers.bulkCreate(
        value.inhouse_warp_ids.map((inhouse_warp_id) => ({
          inhouse_warp_id,
          beam_sale_id: beam_sale_id,
        }))
      );
  }

  const jobBeamSent = await models.beam_sale.update(req.body, {
    where: { id: beam_sale_id },
  });
  res.locals.message = "Beam sale updated successfully";
  res
    .status(200)
    .json(
      new ApiResponse(200, { beamSaleDetail }, "Beam sale updated successfully")
    );
});

const createJobWorkBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const { bill_id } = req.query;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "Job_work_bill",
    opration: "create",
    user_id,
    company_id,
  });
  if (!permission) {
    throw new ApiError(
      403,
      "You don't have permission to create yarn sale bill"
    );
  }

  const JobWorkSchema = Joi.object({
    E_way_bill_no: Joi.string().required(),
    invoice_no: Joi.string().required(),
    bill_date: Joi.date().required(),
    due_date: Joi.date().required(),
    job_work_id: Joi.number().integer().positive().required(),
    discount_value: Joi.number().precision(2).required(), // Added precision
    discount_amount: Joi.number().precision(2).required(), // Added precision
    SGST_value: Joi.number().precision(2).required(), // Added precision
    SGST_amount: Joi.number().precision(2).required(), // Added precision
    CGST_value: Joi.number().precision(2).required(), // Added precision
    CGST_amount: Joi.number().precision(2).required(), // Added precision
    IGST_value: Joi.number().precision(2).required(), // Added precision
    IGST_amount: Joi.number().precision(2).required(), // Added precision
    round_off_amount: Joi.number().precision(2).required(), // Added precision
    net_amount: Joi.number().precision(2).required(), // Added precision
    net_rate: Joi.number().precision(2).required(), // Added precision
    amount: Joi.number().required(),
    rate: Joi.number().required(),
    is_gray: Joi.boolean().optional(),
  });

  const { error, value } = JobWorkSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error);
  }

  if (value.invoice_no && !bill_id) {
    if (
      await models.job_work_bills.findOne({
        where: { invoice_no: value.invoice_no, company_id },
      })
    ) {
      throw new ApiError(400, "Invoice number already exists");
    }
  }

  if (value.E_way_bill_no && !bill_id) {
    if (
      await models.job_work_bills.findOne({
        where: { E_way_bill_no: value.E_way_bill_no, company_id },
      })
    ) {
      throw new ApiError(400, "E-way bill number already exists");
    }
  }

  const is_calculation_correct =
    await saleService.validateJobWorkBillCalucation(value);

  let challanCondition = { job_work_id: value.job_work_id, company_id };

  if (bill_id) {
    challanCondition = { id: bill_id, company_id };
  }

  const challan = await saleService.findOneJobWorkBill({
    where: challanCondition,
  });

  const t = await await models.sequelize.transaction();

  let yarnJobTakaBill;
  if (!challan) {
    yarnJobTakaBill = await saleService.createJobWorkBill(
      {
        ...value,
        created_by: user_id,
        company_id,
      },
      t
    );

    if (value.job_work_id && yarnJobTakaBill) {
      const yarnChallan = await saleService.updateJobWork(
        { bill_status: "confirmed" },
        {
          where: {
            id: value.job_work_id,
          },
        },
        t
      );
    }
  } else {
    yarnJobTakaBill = await saleService.updateJobWorkBill(
      {
        ...value,
        created_by: user_id,
        company_id,
      },
      { where: challanCondition },
      t
    );
  }

  if (!yarnJobTakaBill) {
    throw new ApiError(400, "job work not created");
  }

  await t.commit();
  let message = bill_id
    ? "Job work bill updated successfully"
    : "Job work bill created successfully";
  res.locals.message = message;
  res.status(200).json(new ApiResponse(200, { yarnJobTakaBill }, message));
});

const createJobWorkManullyBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const { bill_id } = req.query;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "Job_work_bill",
    opration: "create",
    user_id,
    company_id,
  });
  if (!permission) {
    throw new ApiError(
      403,
      "You don't have permission to create yarn sale bill"
    );
  }

  const JobWorkSchema = Joi.object({
    E_way_bill_no: Joi.string().required(),
    invoice_no: Joi.string().required(),
    bill_date: Joi.date().required(),
    due_date: Joi.date().required(),
    job_work_id: Joi.number().integer().positive().required(),
    discount_value: Joi.number().precision(2).required(), // Added precision
    discount_amount: Joi.number().precision(2).required(), // Added precision
    SGST_value: Joi.number().precision(2).required(), // Added precision
    SGST_amount: Joi.number().precision(2).required(), // Added precision
    CGST_value: Joi.number().precision(2).required(), // Added precision
    CGST_amount: Joi.number().precision(2).required(), // Added precision
    IGST_value: Joi.number().precision(2).required(), // Added precision
    IGST_amount: Joi.number().precision(2).required(), // Added precision
    round_off_amount: Joi.number().precision(2).required(), // Added precision
    net_amount: Joi.number().precision(2).required(), // Added precision
    net_rate: Joi.number().precision(2).required(), // Added precision
    amount: Joi.number().required(),
    rate: Joi.number().required(),
    is_gray: Joi.boolean().optional(),
  });

  const { error, value } = JobWorkSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error);
  }

  if (value.invoice_no && !bill_id) {
    if (
      await models.job_work_bills.findOne({
        where: { invoice_no: value.invoice_no, company_id },
      })
    ) {
      throw new ApiError(400, "Invoice number already exists");
    }
  }

  if (value.E_way_bill_no && !bill_id) {
    if (
      await models.job_work_bills.findOne({
        where: { E_way_bill_no: value.E_way_bill_no, company_id },
      })
    ) {
      throw new ApiError(400, "E-way bill number already exists");
    }
  }

  const is_calculation_correct =
    await saleService.validateJobWorkBillCalucation(value);

  let challanCondition = { job_work_id: value.job_work_id, company_id };

  if (bill_id) {
    challanCondition = { id: bill_id, company_id };
  }

  const challan = await saleService.findOneJobWorkBill({
    where: challanCondition,
  });

  const t = await await models.sequelize.transaction();

  let yarnJobTakaBill;
  if (!challan) {
    yarnJobTakaBill = await saleService.createJobWorkBill(
      {
        ...value,
        created_by: user_id,
        company_id,
      },
      t
    );

    if (value.job_work_id && yarnJobTakaBill) {
      const yarnChallan = await saleService.updateJobWork(
        { bill_status: "confirmed" },
        {
          where: {
            id: value.job_work_id,
          },
        },
        t
      );
    }
  } else {
    yarnJobTakaBill = await saleService.updateJobWorkBill(
      {
        ...value,
        created_by: user_id,
        company_id,
      },
      { where: challanCondition },
      t
    );
  }

  if (!yarnJobTakaBill) {
    throw new ApiError(400, "job work not created");
  }

  await t.commit();
  let message = bill_id
    ? "Job work bill updated successfully"
    : "Job work bill created successfully";
  res.locals.message = message;
  res.status(200).json(new ApiResponse(200, { yarnJobTakaBill }, message));
});

const getJobWorkByIdBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const jobWorkBill = await saleService.findOneJobWorkBill({
    where: {
      job_work_id: req.params.id,
      company_id,
    },
    include: [
      {
        model: models.job_works,
      },
    ],
  });
  res
    .status(200)
    .json(
      new ApiResponse(200, jobWorkBill, "yarn sale bill fetched successfully")
    );
});

const getLastJobWorkChallanNo = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const is_gray = req.query.is_gray;
  let condition = { company_id };
  if (is_gray) {
    condition.is_gray = is_gray;
  }
  const jobWorkBill = await saleService.getJobWorkById({
    attributes: ["challan_no"],
    where: condition,
    order: [["id", "DESC"]],
  });
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        jobWorkBill?.challan_no ?? 0,
        "yarn sale bill fetched successfully"
      )
    );
});

const getJobWorkListBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  let {
    page,
    pageSize,
    supplier_name,
    fromDate,
    toDate,
    sortOn,
    sortOrder,
    is_paid,
    is_gray,
    bill_status,
  } = req.query;

  let billCondition = req.condition;

  if (sortOn && sortOrder) {
    sortOn = sortOn;
    sortOrder = sortOrder;
  } else {
    sortOn = "id";
    sortOrder = "DESC";
  }

  if (is_gray) {
    billCondition.is_gray = is_gray;
  }

  if (bill_status) {
    billCondition.bill_status = bill_status;
  }

  if (fromDate && toDate) {
    fromDate = moment(fromDate).format("YYYY-MM-DD");
    toDate = moment(toDate).format("YYYY-MM-DD");
    billCondition = {
      ...billCondition,
      bill_date: createDateRange(fromDate, toDate),
    };
  }

  if (is_paid) {
    billCondition.is_paid = is_paid;
  }

  let supplierCondition = {};

  if (supplier_name) {
    supplierCondition = {
      supplier_name: {
        [Op.like]: `%${supplier_name}%`,
      },
    };
  }

  const query = {
    where: {
      ...billCondition,
    },
    include: [
      {
        model: models.job_works,
        include: [
          {
            model: models.supplier,
            where: supplierCondition,
            required: true,
          },
        ],
        required: true,
      },
    ],
  };

  const yarnSaleBill = await saleService.findAllJobWorkBill(
    pagination(
      { ...query, order: [[sortOn, sortOrder]] },
      {
        page,
        pageSize,
      }
    )
  );

  const count = await saleService.countJobWorkBill(query);
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { jovWorkBillList: yarnSaleBill, count },
        "yarn sale bill fetched successfully"
      )
    );
});

const getBeamSaleList = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  let {
    page,
    pageSize,
    sortOn,
    sortOrder,
    quality_id,
    supplier_name,
    beam_type,
    bill_status,
    bill_id,
    machine_name,
  } = req.query;

  let condition = req.condition;
  const supplierCondition = {};
  const bill_condition = {};

  if (bill_id) {
    bill_condition.id = bill_id;
  }

  if (machine_name) {
    condition.machine_name = machine_name;
  }

  if (quality_id) {
    condition.quality_id = quality_id;
  }

  if (supplier_name) {
    supplierCondition.supplier_name = supplier_name;
  }

  if (beam_type) {
    condition.beam_type = beam_type;
  }

  if (bill_status) {
    condition.bill_status = bill_status;
  }

  let query = {
    where: condition,
    include: [
      {
        model: models.beam_sale_detail,
        include: [
          {
            model: models.loaded_beams,
            include: [
              {
                model: models.job_beam_receive_details,
                required: false,
              },
              {
                model: models.non_pasarela_beam_details,
                required: false,
              },
              {
                model: models.recieve_size_beam_details,
                required: false,
              },
            ],
          },
        ],
      },
      {
        model: models.beam_sale_warp_deniers,
        include: [
          {
            model: models.inhouse_waraping_details,
            include: [
              {
                model: models.yarn_stock_company,
              },
            ],
          },
        ],
      },
      {
        model: models.supplier,
        where: supplierCondition,
        include: [{ model: models.users }],
        required: supplier_name ? true : false,
      },
      {
        model: models.users,
        as: "vehicle",
        include: [
          {
            model: models.vehicles,
          },
        ],
      },
      {
        model: models.inhouse_quality,
        required: true,
      },
      {
        model: models.beam_sale_bill,
        where: bill_condition,
        required: bill_status || bill_id ? true : false,
      },
    ],
    distinct: true,
  };

  sortOn = sortOn ? sortOn : "id";
  sortOrder = sortOrder ? sortOrder : "DESC";
  let order = [[sortOn, sortOrder]];

  const row = await models.beam_sale.findAll({ ...query, order });
  const count = await models.beam_sale.count(query);

  const acc = row.reduce(
    (acc, item) => {
      acc.total_bill_amounts += Number(item.beam_sale_bill?.amount || 0);
      acc.total_weight += Number(item.enter_weight);
      acc.total_meter += Number(item.total_meter);
      acc.total_beams += Number(item.beam_sale_details?.length ?? 0);
      return acc;
    },
    {
      total_beams: 0,
      total_meter: 0,
      total_weight: 0,
      total_bill_amounts: 0,
    }
  );

  let rows = row.slice(page * pageSize, (page + 1) * pageSize);
  return res
    .status(200)
    .json(new ApiResponse(200, { rows, count, ...acc }, "success"));
});

const getBeamSaleById = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const beam_sale_id = req.params.id;

  let condition = {
    id: beam_sale_id,
    company_id,
  };

  const beamSale = await models.beam_sale.findOne({
    where: condition,
    include: [
      {
        model: models.beam_sale_detail,
        include: [
          {
            model: models.loaded_beams,
            include: [
              {
                model: models.job_beam_receive_details,
                required: false,
              },
              {
                model: models.non_pasarela_beam_details,
                required: false,
              },
              {
                model: models.recieve_size_beam_details,
                required: false,
              },
            ],
          },
        ],
      },
      {
        model: models.beam_sale_warp_deniers,
        include: [
          {
            model: models.inhouse_waraping_details,
            include: [
              {
                model: models.yarn_stock_company,
              },
            ],
          },
        ],
      },
      { model: models.supplier, include: [{ model: models.users }] },
      {
        model: models.users,
        as: "vehicle",
        include: [
          {
            model: models.vehicles,
          },
        ],
      },
      {
        model: models.beam_sale_bill,
      },
      {
        model: models.inhouse_quality,
        required: true,
      },
    ],
  });

  if (!beamSale) {
    throw new ApiError(404, "Beam sale not found");
  }

  res.status(200).json(new ApiResponse(200, beamSale, "success"));
});

const deleteBeamSale = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const beam_sale_id = req.params.id;

  // Check permission to delete
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "beam-sale",
    opration: "delete",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to delete beam sale");
  }

  // Find the beam sale and its details
  const beamSaleDetail = await models.beam_sale.findOne({
    where: {
      id: beam_sale_id,
    },
    include: [{ model: models.beam_sale_detail }],
  });

  if (!beamSaleDetail) {
    throw new ApiError(404, "Beam sale not found");
  }

  // Determine status update based on beam type
  let status =
    beamSaleDetail.beam_type === "pasarela(primary)"
      ? "pasarela"
      : "non-pasarela";

  // Update related loaded beams status
  await models.loaded_beams.update(
    { status },
    {
      where: {
        id: beamSaleDetail.beam_sale_details.map((d) => d.beam_load_id),
      },
    }
  );

  // Delete beam sale details
  await models.beam_sale_detail.destroy({
    where: {
      beam_sale_id,
    },
  });

  // Delete beam sale warp deniers
  await models.beam_sale_warp_deniers.destroy({
    where: {
      beam_sale_id,
    },
  });

  // Delete the beam sale itself
  const deletedBeamSale = await models.beam_sale.destroy({
    where: { id: beam_sale_id },
  });

  // Respond with success message
  res.locals.message = "Beam sale deleted successfully";
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { deletedBeamSale },
        "Beam sale deleted successfully"
      )
    );
});

const getLastBeamSaleChallanNo = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const beam_sale = await models.beam_sale.findOne({
    where: {
      company_id,
    },
    order: [["id", "DESC"]],
  });
  const result = beam_sale?.challan_no ?? 0;

  res
    .status(200)
    .json(new ApiResponse(200, result, "yarn sale bill fetched successfully"));
});

const createBeamSaleChallanReturn = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "beam_sale_return",
    opration: "create",
    user_id,
    company_id,
  });
  if (!permission) {
    throw new ApiError(
      403,
      "You don't have per mission to create purchase taka return"
    );
  }

  const retrunTakaSchema = Joi.object({
    beam_sale_id: Joi.number().integer().required(),
    beam_sale_detail_ids: Joi.array()
      .required()
      .items(Joi.number().integer().required()),
    createdAt: Joi.date().required(),
    supplier_name: Joi.string().required(),
    supplier_id: Joi.number().integer().required(),
    quality_id: Joi.number().integer().required(),
  });

  const { value, error } = retrunTakaSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error.details[0].message);
  }

  const checkIfalreadyReturn = await models.beam_sale_detail.findAll({
    where: {
      id: {
        [Op.in]: value.beam_sale_detail_ids,
      },
      is_return: true,
    },
  });

  if (checkIfalreadyReturn.length > 0) {
    throw new ApiError(400, "Beam sale detail already return");
  }

  const transaction = await models.sequelize.transaction();
  const retrunTaka = await models.beam_sale_return.create(
    {
      ...value,
      company_id,
      created_by: user_id,
    },
    { transaction }
  );

  const saleChallan = await models.beam_sale.findOne(
    {
      where: {
        id: value.beam_sale_id,
        company_id,
      },
      include: [
        {
          model: models.beam_sale_detail,
          include: [
            {
              model: models.loaded_beams,
              include: [
                {
                  model: models.job_beam_receive_details,
                  required: false,
                },
                {
                  model: models.non_pasarela_beam_details,
                  required: false,
                },
                {
                  model: models.recieve_size_beam_details,
                  required: false,
                },
              ],
            },
          ],
        },
        {
          model: models.users,
          as: "vehicle",
          include: [
            {
              model: models.vehicles,
            },
          ],
        },
        {
          model: models.inhouse_quality,
          required: true,
        },
        {
          model: models.beam_sale_bill,
          required: true,
        },
      ],
      distinct: true,
    },
    { transaction }
  );

  if (!saleChallan) {
    throw new ApiError(400, "Invalid sale challan id");
  }

  let totalMeter = 0;
  for (let item of value.beam_sale_detail_ids) {
    await models.beam_sale_detail.update(
      { is_returned: true, beam_sale_return_id: retrunTaka.id },
      { where: { id: item }, transaction }
    );
    const saleChllanDetail = await models.beam_sale_detail.findOne({
      where: {
        id: item,
      },
      include: [
        {
          model: models.loaded_beams,
          include: [
            {
              model: models.job_beam_receive_details,
              required: false,
            },
            {
              model: models.non_pasarela_beam_details,
              required: false,
            },
            {
              model: models.recieve_size_beam_details,
              required: false,
            },
          ],
        },
      ],
      transaction,
    });

    let loadedBeam = saleChllanDetail.loaded_beam;
    let objectMeter =
      loadedBeam.non_pasarela_beam_detail ||
      loadedBeam.job_beam_receive_detail ||
      loadedBeam.recieve_size_beam_detail;
    totalMeter =
      totalMeter + (Number(objectMeter.meters ?? objectMeter.meter) || 0);
  }

  const creditNoteNumber = await accountService.getLastCreditNoteNumber(
    company_id,
    transaction
  );
  let amount = (Number(saleChallan?.beam_sale_bill?.rate) || 0) * totalMeter;
  const SGST_value = saleChallan?.beam_sale_bill?.SGST_value;
  const CGST_value = saleChallan?.beamSaleBill?.CGST_value;
  const IGST_value = saleChallan?.beamSaleBill?.IGST_value;

  // let IGST_amount = (amount * saleChallan?.beam_sale_bill?.IGST_value) / 100
  // let CGST_amount = (amount * saleChallan?.beam_sale_bill?.CGST_value) / 100
  // let SGST_amount = (amount * saleChallan?.beam_sale_bill?.SGST_value) / 100

  const discount_value = Number(saleChallan?.beam_sale_bill?.discount_value);
  const discount_amount = (discount_value * amount) / 100;
  amount = +amount - +discount_amount;

  const billReturnInfo = calculateFinalNetAmount(
    amount,
    SGST_value,
    CGST_value,
    IGST_value,
    0,
    0
  );

  // const net_amount_without_roundoff = (amount + SGST_amount + CGST_amount + IGST_amount) - discount_amount
  // const net_amount = Math.round(net_amount_without_roundoff)

  const creditNoteObject = {
    company_id,
    created_by: user_id,
    credit_note_number: creditNoteNumber,
    credit_note_type: CREDIT_NOTE_TYPE.BEAM_SALE_RETURN,
    bill_id: saleChallan?.beam_sale_bill?.id,
    model: "beam_sale_bill",
    beam_sale_id: value.sale_challan_id,
    quality_id: value.quality_id,
    gray_order_id: null,
    party_id: null,
    beam_sale_return_id: retrunTaka.id,
    hsn_no: saleChallan.inhouse_quality.vat_hsn_no,
    total_taka: value.beam_sale_detail_ids.length,
    total_meter: totalMeter,
    quantity: null,
    amount,
    net_amount: billReturnInfo?.roundedNetAmount,
    round_off_amount: billReturnInfo?.roundOffValue,
    net_rate: 0,
    rate: Number(saleChallan?.beam_sale_bill?.rate) || 0,
    tcs_value: null,
    tcs_amount: null,
    invoice_no: saleChallan?.beam_sale_bill?.invoice_no,
    particular_name: "Beam Sale challan return",
    extra_tex_value: null,
    extra_tex_amount: null,
    IGST_value: saleChallan?.beam_sale_bill?.IGST_value,
    IGST_amount: billReturnInfo?.igstAmount,
    CGST_value: saleChallan?.beam_sale_bill?.CGST_value,
    CGST_amount: billReturnInfo?.cgstAmount,
    SGST_value: saleChallan?.beam_sale_bill?.SGST_value,
    SGST_amount: billReturnInfo?.sgstAmount,
    discount_value,
    discount_amount,
    supplier_id: saleChallan.supplier_id,
  };

  await models.credit_notes.create(creditNoteObject, { transaction });

  await transaction.commit();

  res.locals.message = "Beam Sale challan return created successfully";
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        retrunTaka,
        "Beam Sale challan return created successfully"
      )
    );
});

const createJobGraySaleBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const { bill_id } = req.query;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "job_gray_sale_bill",
    opration: "create",
    user_id,
    company_id,
  });
  if (!permission) {
    throw new ApiError(
      403,
      "You don't have permission to create yarn sale bill"
    );
  }

  const jobGraySaleBillSchema = Joi.object({
    order_id: Joi.number().integer().optional().allow(null),
    party_id: Joi.number().integer().required(),
    broker_id: Joi.number().integer().required(),
    invoice_no: Joi.string().required(),
    machine_name: Joi.string().required(),
    quality_id: Joi.number().integer().required(),
    total_taka: Joi.number().precision(2).required(),
    total_meter: Joi.number().precision(2).required(),
    rate: Joi.number().precision(2).optional(),
    net_amount: Joi.number().precision(2).optional(),
    due_days: Joi.number().integer().required(),
    hsn_no: Joi.string().required(),
    gst_rate: Joi.number().precision(2).optional().allow(null),
    is_gray: Joi.boolean().optional(),
    discount_value: Joi.number().precision(2).optional().allow(null),
    discount_amount: Joi.number().precision(2).optional().allow(null),
    SGST_value: Joi.number().precision(2).optional().allow(null),
    SGST_amount: Joi.number().precision(2).optional().allow(null),
    CGST_value: Joi.number().precision(2).optional().allow(null),
    CGST_amount: Joi.number().precision(2).optional().allow(null),
    IGST_value: Joi.number().precision(2).optional().allow(null),
    IGST_amount: Joi.number().precision(2).optional().allow(null),
    round_off_amount: Joi.number().precision(2).optional().allow(null),
    amount: Joi.number().precision(2).optional().allow(null),
    createdAt: Joi.date().optional().allow(null),
  });

  const jobGraySaleBillArraySchema = Joi.array().items(jobGraySaleBillSchema);

  const { value, error } = jobGraySaleBillArraySchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error.message);
  }

  let failed = [];
  for (let value of req.body) {
    const existBeamSaleBill = await models.job_gray_sale_bill.findOne({
      where: {
        invoice_no: value.invoice_no,
        company_id,
      },
    });

    if (existBeamSaleBill) {
      failed.push(value.invoice_no);
      continue;
    }

    if (
      value.invoice_no &&
      (await models.job_gray_sale_bill.findOne({
        where: {
          invoice_no: value.invoice_no,
          company_id,
        },
      }))
    ) {
      failed.push(value.invoice_no);
      continue;
    }

    if (value.party_id) {
      const exist = await userService.findOneUser({
        where: {
          id: value.party_id,
          company_id,
          role_id: user_role_id["party"],
        },
      });

      if (!exist) {
        throw new ApiError(400, "Party id not found");
      }
    }

    if (value.broker_id) {
      const exist = await userService.findOneUser({
        where: {
          id: value.broker_id,
          company_id,
          role_id: user_role_id["broker"],
        },
      });

      if (!exist) {
        throw new ApiError(400, "Broker id not found");
      }
    }

    if (value.quality_id) {
      const exist = await qualityMasterService.findOneInhouseQuality({
        where: {
          id: value.quality_id,
          company_id,
        },
      });

      if (!exist) {
        throw new ApiError(400, "Quality id not found");
      }
    }

    // const is_calculation_correct = await saleService.validateJobGraySaleBillCalucation(value)

    let jobGraySaleBill;
    if (bill_id) {
      await models.job_gray_sale_bill.update(
        {
          ...value,
        },
        {
          where: {
            id: bill_id,
          },
        }
      );
      jobGraySaleBill = await models.job_gray_sale_bill.findOne({
        where: {
          id: bill_id,
        },
      });
    } else {
      jobGraySaleBill = await models.job_gray_sale_bill.create({
        ...value,
        is_partial_payment: false,
        gst_rate: value.rate,
        created_by: user_id,
        company_id,
      });
    }
  }
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        undefined,
        `Successfully created${
          failed.length
            ? ` with failed invoice numbers: ${failed.join(", ")}`
            : ""
        }.`
      )
    );
});

const JobGraySaleBillList = catchAsync(async (req, res) => {
  let {
    company_id,
    party_id,
    quality_id,
    fromDate,
    toDate,
    is_paid,
    fromBill,
    toBill,
    sortOn,
    sortOrder,
    page,
    pageSize,
    bill_id,
    is_gray,
  } = req.query;

  let where = {
    company_id,
  };

  if (bill_id) {
    where.id = bill_id;
  }

  if (party_id) {
    where.party_id = party_id;
  }

  if (quality_id) {
    where.quality_id = quality_id;
  }

  if (is_paid) {
    where.is_paid = is_paid;
  }

  if (fromDate && toDate) {
    where.createdAt = createDateRange(fromDate, toDate);
  }

  if (fromBill && toBill) {
    where.invoice_no = {
      [Op.between]: [fromBill, toBill],
    };
  }

  if (is_gray) {
    where.is_gray = is_gray;
  }

  sortOn = sortOn ? sortOn : "id";
  sortOrder = sortOrder ? sortOrder : "DESC";

  const query = {
    where,
    include: [
      {
        model: models.users,
        as: "party",
      },
      {
        model: models.users,
        as: "broker",
      },
      {
        model: models.inhouse_quality,
      },
    ],
  };

  let order = [[sortOn, sortOrder]];
  const jobGraySaleBillRow = await models.job_gray_sale_bill.findAll({
    ...query,
    order,
  });
  const count = await models.job_gray_sale_bill.count(query);

  const acc = jobGraySaleBillRow.reduce(
    (acc, curr) => {
      acc.total_meters += Number(curr.total_meter);
      acc.total_amounts += Number(curr.amount);
      acc.total_net_amounts += Number(curr.net_amount);
      acc.total_takas += Number(curr.total_taka);

      return acc;
    },
    {
      total_meters: 0,
      total_amounts: 0,
      total_net_amounts: 0,
      total_takas: 0,
    }
  );

  let jobGraySaleBill = jobGraySaleBillRow.slice(
    page * pageSize,
    page * pageSize + pageSize
  );
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { jobGraySaleBill, count, ...acc },
        "job gray sale bill list"
      )
    );
});

const JobGraySaleBillById = catchAsync(async (req, res) => {
  const id = req.params.id;
  const company_id = req.query.company_id;

  const query = {
    where: {
      id,
      company_id,
    },
    include: [
      {
        model: models.users,
        as: "party",
      },
      {
        model: models.users,
        as: "broker",
      },
      {
        model: models.inhouse_quality,
      },
    ],
  };

  const jobGraySaleBill = await models.job_gray_sale_bill.findOne(query);

  return res
    .status(200)
    .json(new ApiResponse(200, { jobGraySaleBill }, "job gray sale bill list"));
});

const deleteJobGraySaleBill = catchAsync(async (req, res) => {
  const id = req.params.id;
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "job_gray_sale_bill",
    opration: "delete",
    user_id,
    company_id,
  });
  if (!permission) {
    throw new ApiError(403, "You don't have permission to delete sale bill");
  }
  const jobGraySaleBill = await models.job_gray_sale_bill.findOne({
    where: {
      id,
      company_id,
    },
  });
  if (!jobGraySaleBill) {
    throw new ApiError(404, "job gray sale bill not found");
  }

  await models.job_gray_sale_bill.destroy({
    where: {
      id,
    },
  });

  return res
    .status(200)
    .json(
      new ApiResponse(200, undefined, "job gray sale bill deleted successfully")
    );
});

const createSaleBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const { bill_id } = req.query;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "sale_bill",
    opration: "create",
    user_id,
    company_id,
  });
  if (!permission) {
    throw new ApiError(403, "You don't have permission to create sale bill");
  }

  const jobBillSchema = Joi.object({
    order_id: Joi.number().integer().optional().allow(null),
    party_id: Joi.number().integer().required(),
    broker_id: Joi.number().integer().required(),
    invoice_no: Joi.string().required(),
    machine_name: Joi.string().required(),
    quality_id: Joi.number().integer().required(),
    sale_challan_id: Joi.number().integer().optional(),
    e_way_bill_no: Joi.string().optional().allow(null),
    total_taka: Joi.number().precision(2).required(),
    total_meter: Joi.number().precision(2).required(),
    rate: Joi.number().precision(2).optional(),
    net_amount: Joi.number().precision(2).optional(),
    due_days: Joi.number().integer().required(),
    hsn_no: Joi.string().required(),
    is_gray: Joi.boolean().optional(),
    discount_value: Joi.number().precision(2).optional().allow(null),
    discount_amount: Joi.number().precision(2).optional().allow(null),
    SGST_value: Joi.number().precision(2).optional().allow(null),
    SGST_amount: Joi.number().precision(2).optional().allow(null),
    CGST_value: Joi.number().precision(2).optional().allow(null),
    CGST_amount: Joi.number().precision(2).optional().allow(null),
    IGST_value: Joi.number().precision(2).optional().allow(null),
    IGST_amount: Joi.number().precision(2).optional().allow(null),
    round_off_amount: Joi.number().precision(2).optional().allow(null),
    amount: Joi.number().precision(2).optional().allow(null),
    gst_value: Joi.number().optional().allow(null),
  });

  const jobBillSchemaArraySchema = Joi.array().items(jobBillSchema);

  const { value, error } = jobBillSchemaArraySchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error.message);
  }

  const transaction = await models.sequelize.transaction();
  for (let value of req.body) {
    if (value.sale_challan_id) {
      const existChallan = await models.sale_challans.findOne({
        where: {
          id: value.sale_challan_id,
          company_id,
        },
      });

      if (!existChallan) {
        throw new ApiError(400, "Sale challan not found");
      }
    }

    if (value.sale_challan_id) {
      const exist = await models.sale_bills.findOne({
        where: {
          sale_challan_id: value.sale_challan_id,
          company_id,
        },
      });
      if (exist) {
        throw new ApiError(400, "Bill exist with same sale challan id");
      }
    }

    if (
      value.invoice_no &&
      (await models.sale_bills.findOne({
        where: {
          invoice_no: value.invoice_no,
          company_id,
        },
      }))
    ) {
      throw new ApiError(400, "invoice no already exist");
    }

    if (value.party_id) {
      const exist = await userService.findOneUser({
        where: {
          id: value.party_id,
          company_id,
          role_id: user_role_id["party"],
        },
      });

      if (!exist) {
        throw new ApiError(400, "Party id not found");
      }
    }

    if (value.broker_id) {
      const exist = await userService.findOneUser({
        where: {
          id: value.broker_id,
          company_id,
          role_id: user_role_id["broker"],
        },
      });

      if (!exist) {
        throw new ApiError(400, "Broker id not found");
      }
    }

    if (value.quality_id) {
      const exist = await qualityMasterService.findOneInhouseQuality({
        where: {
          id: value.quality_id,
          company_id,
        },
      });

      if (!exist) {
        throw new ApiError(400, "Quality id not found");
      }
    }

    // const is_calculation_correct = await saleService.validateJobGraySaleBillCalucation(value)

    let jobSaleBill;
    if (bill_id) {
      await models.sale_bills.update(
        {
          ...value,
        },
        {
          where: {
            id: bill_id,
          },
          transaction,
        }
      );
      jobSaleBill = await models.sale_bills.findOne({
        where: {
          id: bill_id,
        },
        transaction,
      });
    } else {
      jobSaleBill = await models.sale_bills.create(
        {
          ...value,
          is_partial_payment: false,
          created_by: user_id,
          company_id,
        },
        { transaction }
      );
    }

    if (value.sale_challan_id) {
      let sale_challan_update = await models.sale_challans.update(
        {
          bill_status: "received",
        },
        {
          where: {
            id: value.sale_challan_id,
          },
          transaction,
        }
      );
    }
  }

  await transaction.commit();

  res.locals.message = "Sale bill created successfully";
  res
    .status(200)
    .json(new ApiResponse(200, {}, "Sale bill created successfully"));
});

const SaleBillList = catchAsync(async (req, res) => {
  let {
    company_id,
    party_id,
    quality_id,
    fromDate,
    toDate,
    is_paid,
    fromBill,
    toBill,
    sortOn,
    sortOrder,
    page,
    pageSize,
    bill_id,
  } = req.query;

  let where = {
    company_id,
  };

  if (bill_id) {
    where.id = bill_id;
  }

  if (party_id) {
    where.party_id = party_id;
  }

  if (quality_id) {
    where.quality_id = quality_id;
  }

  if (is_paid) {
    where.is_paid = is_paid;
  }

  if (fromDate && toDate) {
    where.createdAt = createDateRange(fromDate, toDate);
  }

  if (fromBill && toBill) {
    where.invoice_no = {
      [Op.between]: [fromBill, toBill],
    };
  }

  sortOn = sortOn ? sortOn : "id";
  sortOrder = sortOrder ? sortOrder : "DESC";

  const query = {
    where,
    include: [
      {
        model: models.users,
        as: "party",
        required: false,
      },
      {
        model: models.gray_orders,
        required: false,
      },
      {
        model: models.users,
        as: "broker",
        required: false,
      },
      {
        model: models.inhouse_quality,
        required: false,
      },
      {
        model: models.sale_challans,
        attributes: {
          include: [
            [
              literal(`
                                (
                                (SELECT 1)
                                )
                            `),
              "all_returned",
            ],
          ],
        },
        required: false,
        include: [
          {
            model: models.sale_challan_details,
            required: false,
          },
          {
            model: models.gray_orders,
            required: false,
          },
        ],
      },
    ],
  };

  let order = [[sortOn, sortOrder]];
  const SaleBillRow = await models.sale_bills.findAll({ ...query, order });
  const count = await models.sale_bills.count(query);

  const acc = SaleBillRow.reduce(
    (acc, curr) => {
      acc.total_meters += Number(curr.total_meter);
      acc.total_amounts += Number(curr.amount);
      acc.total_net_amounts += Number(curr.net_amount);
      acc.total_takas += Number(curr.total_taka);
      return acc;
    },
    {
      total_meters: 0,
      total_amounts: 0,
      total_net_amounts: 0,
      total_takas: 0,
    }
  );

  let SaleBill = SaleBillRow.slice(page * pageSize, page * pageSize + pageSize);

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { SaleBill, count, ...acc },
        "job gray sale bill list"
      )
    );
});

const SaleBillById = catchAsync(async (req, res) => {
  const id = req.params.id;
  const company_id = req.query.company_id;

  const query = {
    where: {
      id,
      company_id,
    },
    include: [
      {
        model: models.users,
        as: "party",
      },
      {
        model: models.users,
        as: "broker",
      },
      {
        model: models.inhouse_quality,
      },
    ],
  };

  const SaleBill = await models.sale_bills.findOne(query);

  return res
    .status(200)
    .json(new ApiResponse(200, { SaleBill }, "job gray sale bill list"));
});

const deleteSaleBill = catchAsync(async (req, res) => {
  const id = req.params.id;
  const company_id = req.query.company_id;

  await models.sale_bills.destroy({
    where: {
      id,
      company_id,
    },
  });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "job gray sale bill deleted successfully"));
});

const getLastSaleBillInvoiceNo = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  const lastInvoiceData = await models.sale_bills.findOne({
    where: { company_id },
    order: [["id", "DESC"]],
  });
  return res
    .status(200)
    .json(
      new ApiResponse(200, { lastInvoiceData }, "job gray sale bill invoice no")
    );
});

const saleBillExist = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  const exist = await models.sale_bills.findOne({
    where: { company_id, invoice_no: req.params.invoice_no },
  });
  return res
    .status(200)
    .json(new ApiResponse(200, { exist }, "job gray sale bill exist"));
});

const grayJobBillExist = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  const exist = await models.job_gray_sale_bill.findOne({
    where: { company_id, invoice_no: req.params.invoice_no },
  });
  return res
    .status(200)
    .json(new ApiResponse(200, { exist }, "job gray sale bill exist"));
});

const getLastJobGrayBillOrderInvoiceNo = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  const lastInvoiceData = await models.job_gray_sale_bill.findOne({
    where: { company_id },
    order: [["id", "DESC"]],
  });
  return res
    .status(200)
    .json(
      new ApiResponse(200, { lastInvoiceData }, "job gray sale bill invoice no")
    );
});

const createBeamSaleBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const { bill_id } = req.body;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "beam_sale_bill",
    opration: "create",
    user_id,
    company_id,
  });
  if (!permission) {
    throw new ApiError(
      403,
      "You don't have permission to create yarn sale bill"
    );
  }

  const BeamSaleSchema = Joi.object({
    E_way_bill_no: Joi.string().required(),
    invoice_no: Joi.string().required(),
    bill_date: Joi.date().required(),
    due_date: Joi.date().required(),
    beam_sale_id: Joi.number().integer().positive().required(),
    discount_value: Joi.number().precision(2).required(), // Added precision
    discount_amount: Joi.number().precision(2).required(), // Added precision
    SGST_value: Joi.number().precision(2).required(), // Added precision
    SGST_amount: Joi.number().precision(2).required(), // Added precision
    CGST_value: Joi.number().precision(2).required(), // Added precision
    CGST_amount: Joi.number().precision(2).required(), // Added precision
    IGST_value: Joi.number().precision(2).required(), // Added precision
    IGST_amount: Joi.number().precision(2).required(), // Added precision
    round_off_amount: Joi.number().precision(2).required(), // Added precision
    net_amount: Joi.number().precision(2).required(), // Added precision
    net_rate: Joi.number().precision(2).required(), // Added precision
    amount: Joi.number().required(),
    rate: Joi.number().required(),
  });

  const { error, value } = BeamSaleSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }
  let challanCondition = { beam_sale_id: value.beam_sale_id, company_id };

  if (bill_id) {
    challanCondition = { id: bill_id, company_id };
  }

  const challan = await models.beam_sale_bill.findOne({
    where: challanCondition,
  });

  const t = await models.sequelize.transaction();

  let beamSaleBill = null;
  if (!challan) {
    beamSaleBill = await models.beam_sale_bill.create(
      {
        ...value,
        created_by: user_id,
        company_id,
      },
      t
    );

    if (value.beam_sale_id && beamSaleBill) {
      const yarnChallan = await models.beam_sale.update(
        { bill_status: "confirmed" },
        {
          where: {
            id: value.beam_sale_id,
          },
        },
        t
      );
    }
  } else {
    beamSaleBill = await models.beam_sale_bill.update(
      {
        ...value,
        created_by: user_id,
        company_id,
      },
      { where: challanCondition },
      t
    );
  }

  if (!beamSaleBill) {
    throw new ApiError(401, "job work not created");
  }

  await t.commit();
  let message = bill_id
    ? "Job work bill updated successfully"
    : "Job work bill created successfully";
  res.locals.message = message;
  res.status(200).json(new ApiResponse(200, { beamSaleBill }, message));
});

const getBeamSaleByIdBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const BeamSaleBill = await models.beam_sale_bill.findOne({
    where: {
      beam_sale_id: req.params.id,
      company_id,
    },
    include: [
      {
        model: models.beam_sale,
      },
    ],
  });
  res
    .status(200)
    .json(
      new ApiResponse(200, BeamSaleBill, "yarn sale bill fetched successfully")
    );
});

const getBeamSaleListBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  let {
    page,
    pageSize,
    supplier_name,
    fromDate,
    toDate,
    sortOn,
    sortOrder,
    is_paid,
  } = req.query;

  let billCondition = req.condition;

  if (sortOn && sortOrder) {
    sortOn = sortOn;
    sortOrder = sortOrder;
  } else {
    sortOn = "id";
    sortOrder = "DESC";
  }

  if (fromDate && toDate) {
    fromDate = moment(fromDate).format("YYYY-MM-DD");
    toDate = moment(toDate).format("YYYY-MM-DD");
    billCondition = {
      ...billCondition,
      bill_date: createDateRange(fromDate, toDate),
    };
  }

  if (is_paid) {
    billCondition.is_paid = is_paid;
  }

  let supplierCondition = {};

  if (supplier_name) {
    supplierCondition = {
      supplier_name: {
        [Op.like]: `%${supplier_name}%`,
      },
    };
  }

  const query = {
    where: {
      ...billCondition,
    },
    include: [
      {
        model: models.beam_sale,
        include: [
          {
            model: models.supplier,
            where: supplierCondition,
            required: true,
          },
        ],
        required: true,
      },
    ],
  };

  const yarnSaleBill = await models.beam_sale_bill.findAll(
    pagination(
      { ...query, order: [[sortOn, sortOrder]] },
      {
        page,
        pageSize,
      }
    )
  );

  const count = await models.beam_sale_bill.count(query);
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { beamSaleBills: yarnSaleBill, count },
        "yarn sale bill fetched successfully"
      )
    );
});

const createSaleChallan = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    user_id,
    company_id,
    opration: "create",
    sub_module: "sale-challan",
  });
  if (!permission) {
    throw new ApiError(401, "Unauthorized");
  }

  const saleChallanDetailSchema = Joi.object({
    taka_no: Joi.string().optional(),
    meter: Joi.number().optional(),
    weight: Joi.number().optional(),
    index: Joi.number().integer().optional(),
    lot_no: Joi.string().optional(),
    model: Joi.string().optional(),
  });

  const saleChallanTypeSchema = Joi.object({
    sale_challan_type: Joi.string()
      .required()
      .valid("job", "purchase/trading", "taka(inhouse)"),
  });

  const saleChallanSchema = Joi.object({
    customer_gst_state: Joi.string().optional(),
    is_gray: Joi.boolean().optional().default(false),
    challan_type: Joi.string().optional(),
    challan_no: Joi.string().optional(),
    createdAt: Joi.date().optional(),
    pending_meter: Joi.number().optional(),
    pending_weight: Joi.number().optional(),
    pending_taka: Joi.number().optional(),
    company_gst_state: Joi.string().optional(),
    delivery_address: Joi.string().optional(),
    gray_order_id: Joi.number().integer().optional(),
    broker_id: Joi.number().integer().optional(),
    quality_id: Joi.number().integer().optional(),
    vehicle_id: Joi.number().integer().optional(),
    party_id: Joi.number().integer().optional(),
    supplier_id: Joi.number().integer().optional(),
    total_weight: Joi.number().optional(),
    total_taka: Joi.number().optional(),
    total_meter: Joi.number().optional(),
    delivery_note: Joi.string().optional(),
    sale_challan_details: Joi.array().items(saleChallanDetailSchema).optional(),
    sale_challan_types: Joi.array().items(saleChallanTypeSchema).optional(),
  });

  const { value, error } = saleChallanSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  if (value.challan_no) {
    const existChallan = await models.sale_challans.findOne({
      where: {
        challan_no: value.challan_no,
        company_id,
      },
    });

    if (existChallan) {
      throw new ApiError(400, "Challan no already exist");
    }
  }

  let grayOrder;
  if (value.gray_order_id) {
    grayOrder = await orderMasterService.findOneGrayOrder({
      where: {
        id: value.gray_order_id,
        company_id,
      },
    });

    if (!grayOrder) {
      throw new ApiError(404, "gray order not found");
    }

    if (grayOrder && grayOrder.status === "complete") {
      throw new ApiError(400, "order is completed");
    }
  }

  const saleChallan = await models.sale_challans.create({
    ...value,
    created_by: user_id,
    company_id,
  });

  const saleChallanTypes = await models.sale_challan_types.bulkCreate(
    value.sale_challan_types.map((item) => ({
      ...item,
      sale_challan_id: saleChallan.id,
    }))
  );

  const saleChallanDetails = await models.sale_challan_details.bulkCreate(
    value.sale_challan_details.map((item) => ({
      ...item,
      sale_challan_id: saleChallan.id,
      company_id,
    }))
  );

  let grayOrder_obj = {
    pending_taka: value.pending_taka,
    pending_meter: value.pending_meter,
    delivered_taka: +grayOrder.total_taka - +value.pending_taka,
    delivered_meter: +grayOrder.total_meter - +value.pending_meter,
  };

  // total meter validation
  if (value.pending_meter <= 0) {
    grayOrder_obj.status = "complete";
  }

  await orderMasterService.updateGrayOrder(grayOrder_obj, {
    where: {
      id: value.gray_order_id,
      company_id,
    },
  });

  for (let item of value.sale_challan_details) {
    switch (item.model) {
      case "job":
        await models.job_challan_detail.update(
          {
            in_stock: false,
            sale_challan_id: saleChallan.id,
          },
          {
            where: {
              taka_no: item.taka_no,
              company_id,
            },
          }
        );
        break;
      case "purchase/trading":
        await models.purchase_challan_detail.update(
          {
            in_stock: false,
            sale_challan_id: saleChallan.id,
          },
          {
            where: {
              taka_no: item.taka_no,
              company_id,
            },
          }
        );
        break;
      case "taka(inhouse)":
        await models.inhouse_production.update(
          {
            is_stock: false,
            status: INHOUSE_PRODUCTION_STATUS.SOLD,
            sale_challan_id: saleChallan.id,
          },
          {
            where: {
              taka_no: item.taka_no,
              company_id,
            },
          }
        );
        break;
      default:
        break;
    }
  }

  if (value.gray_order_id) {
    const deliveries = await models.schedule_gray_order_delivery.findAll({
      where: {
        gray_order_id: value.gray_order_id,
        party_id: value.party_id,
        delivery_date: createDateRange(value.createdAt, value.createdAt),
        company_id,
        status: { [Op.ne]: "complete" },
      },
    });

    for (let item of deliveries) {
      const pendingMeter = item.pending_meter - saleChallan.total_meter;
      const pendingTaka = item.pending_taka - saleChallan.total_taka;
      await models.schedule_gray_order_delivery.update(
        {
          pending_taka: pendingTaka,
          pending_meter: pendingMeter,
          status:
            pendingTaka <= 0 || pendingMeter <= 0 ? "complete" : "pending",
        },
        {
          where: {
            id: item.id,
            company_id,
          },
        }
      );
    }
  }

  res.locals.message = "Sale challan created successfully";
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { saleChallan, saleChallanTypes, saleChallanDetails },
        "Sale challan created successfully"
      )
    );
});

const updateSaleChallan = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    user_id,
    company_id,
    opration: "update",
    sub_module: "sale-challan",
  });
  if (!permission) {
    throw new ApiError(401, "Unauthorized");
  }

  const saleChallanDetailSchema = Joi.object({
    taka_no: Joi.string().optional(),
    meter: Joi.number().optional(),
    weight: Joi.number().optional(),
    index: Joi.number().integer().optional(),
    lot_no: Joi.string().optional(),
    model: Joi.string().optional(),
  });

  const saleChallanTypeSchema = Joi.object({
    sale_challan_type: Joi.string().optional(),
  });

  const saleChallanSchema = Joi.object({
    customer_gst_state: Joi.string().optional(),
    is_gray: Joi.boolean().optional().default(false),
    challan_type: Joi.string().optional(),
    challan_no: Joi.string().optional(),
    createdAt: Joi.date().optional(),
    pending_meter: Joi.number().optional(),
    pending_weight: Joi.number().optional(),
    pending_taka: Joi.number().optional(),
    company_gst_state: Joi.string().optional(),
    delivery_address: Joi.string().optional(),
    gray_order_id: Joi.number().integer().optional(),
    broker_id: Joi.number().integer().optional(),
    party_id: Joi.number().integer().optional(),
    quality_id: Joi.number().integer().optional(),
    vehicle_id: Joi.number().integer().optional(),
    supplier_id: Joi.number().integer().optional(),
    total_weight: Joi.number().optional(),
    total_taka: Joi.number().optional(),
    delivery_note: Joi.string().optional(),
    total_meter: Joi.number().optional(),
    sale_challan_details: Joi.array().items(saleChallanDetailSchema).optional(),
    sale_challan_types: Joi.array().items(saleChallanTypeSchema).optional(),
  });

  const { value, error } = saleChallanSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  const saleChallan = await models.sale_challans.findOne({
    where: {
      id: req.params.id,
    },
  });

  if (!saleChallan) {
    throw new ApiError(404, "Sale challan not found");
  }

  await models.sale_challans.update(
    { ...value, created_by: user_id, company_id },
    {
      where: {
        id: req.params.id,
      },
    }
  );

  if (value.sale_challan_types) {
    await models.sale_challan_types.destroy({
      where: {
        sale_challan_id: saleChallan.id,
      },
    });
    const saleChallanTypes = await models.sale_challan_types.bulkCreate(
      value.sale_challan_types.map((item) => ({
        ...item,
        sale_challan_id: saleChallan.id,
      }))
    );
  }

  if (value.sale_challan_details) {
    let saleChallanTakas = await models.sale_challan_details.findAll({
      where: {
        sale_challan_id: saleChallan.id,
      },
    });

    await models.sale_challan_details.destroy({
      where: {
        sale_challan_id: saleChallan.id,
      },
    });

    // Handle previous taka related functionality
    for (let item of saleChallanTakas) {
      switch (item.model) {
        case "job":
          await models.job_challan_detail.update(
            {
              in_stock: true,
              sale_challan_id: null,
            },
            {
              where: {
                taka_no: item.taka_no,
                company_id,
              },
            }
          );
          break;
        case "purchase/trading":
          await models.purchase_challan_detail.update(
            {
              in_stock: true,
              sale_challan_id: null,
            },
            {
              where: {
                taka_no: item.taka_no,
                company_id,
              },
            }
          );
          break;
        case "taka(inhouse)":
          await models.inhouse_production.update(
            {
              is_stock: true,
              sale_challan_id: null,
              status: INHOUSE_PRODUCTION_STATUS.IN_STOCK,
            },
            {
              where: {
                taka_no: item.taka_no,
                company_id,
              },
            }
          );
          break;
        default:
          break;
      }
    }

    const saleChallanDetails = await models.sale_challan_details.bulkCreate(
      value.sale_challan_details.map((item) => ({
        ...item,
        sale_challan_id: saleChallan.id,
        company_id,
      }))
    );

    // Functionality for new taka
    for (let item of value.sale_challan_details) {
      switch (item.model) {
        case "job":
          await models.job_challan_detail.update(
            {
              in_stock: false,
              sale_challan_id: saleChallan.id,
            },
            {
              where: {
                taka_no: item.taka_no,
                company_id,
              },
            }
          );
          break;
        case "purchase/trading":
          await models.purchase_challan_detail.update(
            {
              in_stock: false,
              sale_challan_id: saleChallan.id,
            },
            {
              where: {
                taka_no: item.taka_no,
                company_id,
              },
            }
          );
          break;
        case "taka(inhouse)":
          await models.inhouse_production.update(
            {
              is_stock: false,
              sale_challan_id: saleChallan.id,
              status: INHOUSE_PRODUCTION_STATUS.SOLD,
            },
            {
              where: {
                taka_no: item.taka_no,
                company_id,
              },
            }
          );
          break;
        default:
          break;
      }
    }
  }

  let grayOrder = await orderMasterService.findOneGrayOrder({
    where: {
      id: saleChallan.gray_order_id,
    },
  });

  if (value.gray_order_id) {
    grayOrder = await orderMasterService.findOneGrayOrder({
      where: {
        id: value.gray_order_id,
        company_id,
      },
    });

    if (!grayOrder) {
      throw new ApiError(404, "gray order not found");
    }
  }

  let grayOrder_obj = {};
  grayOrder_obj = {
    pending_taka: value.pending_taka,
    pending_meter: value.pending_meter,
    delivered_taka: +grayOrder.total_taka - +value.pending_taka,
    delivered_meter: +grayOrder.total_meter - +value.pending_meter,
  };

  if (value.total_meter < grayOrder.total_meter) {
    grayOrder_obj.status = "pending";
  }

  // total meter validation for complete order
  if (value.pending_meter <= 0) {
    grayOrder_obj.status = "complete";
  }

  await orderMasterService.updateGrayOrder(grayOrder_obj, {
    where: {
      id: grayOrder.id,
      company_id,
    },
  });

  res.locals.message = "Sale challan updated successfully";
  res
    .status(200)
    .json(
      new ApiResponse(200, { saleChallan }, "Sale challan created successfully")
    );
});

const SaleChallanList = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  let {
    is_gray,
    sale_challan_type,
    supplier_id,
    quality_id,
    page = 0,
    pageSize = 10,
    from,
    to,
    bill_status,
    from_challan,
    to_challan,
    order_no,
    sortOn,
    sortOrder,
    party_id,
    returnTaka,
    challan_no,
  } = req.query;

  let condition = req.condition;
  let grayOrderCondition = {};
  let saleChallanTypeCondition = {};

  if (sale_challan_type) {
    saleChallanTypeCondition.sale_challan_type = sale_challan_type;
  }

  if (order_no) {
    grayOrderCondition.order_no = order_no;
  }

  if (challan_no) {
    condition.challan_no = challan_no;
  }

  if (+returnTaka) {
    const returnTakaChallans = await models.sale_challan_details.findAll({
      where: {
        is_returned: 0, // Ensure we fetch only records with `is_returned` false
      },
      attributes: ["sale_challan_id"], // Fetch only `sale_challan_id`
      distinct: true, // Ensure uniqueness
    });

    condition.id = {
      [Op.in]: [
        ...new Set(returnTakaChallans.map((item) => item.sale_challan_id)),
      ], // Extract unique `sale_challan_id`
    };
  }

  if (quality_id) {
    condition.quality_id = quality_id;
  }

  if (bill_status) {
    condition.bill_status = bill_status;
  }

  if (from && to) {
    condition.createdAt = createDateRange(from, to);
  }

  if (from_challan && to_challan) {
    condition.challan_no = {
      [Op.between]: [from_challan, to_challan],
    };
  }

  if (is_gray) {
    condition.is_gray = is_gray;
  }

  //////condition.supplier_id = {
  // [Op.ne] : null
  // }

  if (supplier_id) {
    condition.supplier_id = supplier_id;
  }

  if (party_id) {
    condition.party_id = party_id;
  }

  sortOn = sortOn ? sortOn : "createdAt";
  sortOrder = sortOrder ? sortOrder : "DESC";
  let order = [[sortOn, sortOrder]];

  const query = {
    where: condition,
    include: [
      {
        model: models.sale_challan_types,
        where: saleChallanTypeCondition,
        required: sale_challan_type ? true : false,
      },
      {
        model: models.sale_challan_details,
      },
      {
        model: models.users,
        as: "broker",
      },
      {
        model: models.inhouse_quality,
      },
      {
        model: models.gray_orders,
        where: grayOrderCondition,
        required: order_no ? true : false,
      },
      {
        model: models.supplier,
        include: [
          {
            model: models.users,
            as: "user",
          },
        ],
      },
      {
        model: models.sale_bills,
        required: bill_status ? true : false,
      },
      {
        model: models.users,
        as: "party",
        include: {
          model: models.parties,
        },
      },
      {
        model: models.users,
        as: "vehicle",
        include: {
          model: models.vehicles,
        },
      },
    ],
    distinct: true,
  };

  const list = await models.sale_challans.findAll({ ...query, order });
  const count = await models.sale_challans.count(query);

  let startIndex = page * pageSize;
  let endIndex = startIndex + pageSize;

  const row = list.slice(startIndex, endIndex);

  const { total_taka, total_meter } = list.reduce(
    (acc, curr) => {
      return {
        total_taka: acc.total_taka + curr?.sale_challan_details?.length,
        total_meter: acc.total_meter + curr.total_meter,
      };
    },
    {
      total_taka: 0,
      total_meter: 0,
    }
  );

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { row, count, total_taka, total_meter },
        "Sale challan list fetch successfully"
      )
    );
});

const SaleChallanById = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const saleChallan = await models.sale_challans.findOne({
    where: {
      id: req.params.id,
      company_id,
    },
    include: [
      {
        model: models.sale_challan_types,
      },
      {
        model: models.sale_challan_details,
      },
      {
        model: models.users,
        as: "broker",
      },
      {
        model: models.users,
        as: "vehicle",
        include: {
          model: models.vehicles,
        },
      },
      {
        model: models.inhouse_quality,
      },
      {
        model: models.gray_orders,
      },
      {
        model: models.supplier,
        include: [
          {
            model: models.users,
            as: "user",
          },
        ],
      },
      {
        model: models.sale_bills,
      },
      {
        model: models.users,
        as: "party",
        include: {
          model: models.parties,
        },
      },
    ],
  });

  if (!saleChallan) {
    throw new ApiError(404, "Sale challan not found");
  }

  res
    .status(200)
    .json(
      new ApiResponse(200, { saleChallan }, "Sale challan created successfully")
    );
});

const deleteSaleChallan = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const id = req.params.id;
  const company_id = req.query.company_id;

  const saleChllan = await models.sale_challans.findOne({
    where: {
      id: req.params.id,
    },
  });

  if (!saleChllan) {
    throw new ApiError(404, "Sale challan not found");
  }

  await models.sale_challan_types.destroy({
    where: {
      sale_challan_id: req.params.id,
    },
  });

  let saleChallanTakas = await models.sale_challan_details.findAll({
    where: {
      sale_challan_id: req.params.id,
    },
  });

  await models.sale_challan_details.destroy({
    where: {
      sale_challan_id: req.params.id,
    },
  });

  for (let item of saleChallanTakas) {
    switch (item.model) {
      case "job":
        await models.job_challan_detail.update(
          {
            in_stock: true,
            sale_challan_id: null,
          },
          {
            where: {
              taka_no: item.taka_no,
              company_id,
            },
          }
        );
        break;
      case "purchase/trading":
        await models.purchase_challan_detail.update(
          {
            in_stock: true,
            sale_challan_id: null,
          },
          {
            where: {
              taka_no: item.taka_no,
              company_id,
            },
          }
        );
        break;
      case "taka(inhouse)":
        await models.inhouse_production.update(
          {
            is_stock: true,
            sale_challan_id: null,
            status: INHOUSE_PRODUCTION_STATUS.IN_STOCK,
          },
          {
            where: {
              taka_no: item.taka_no,
              company_id,
            },
          }
        );
        break;
      default:
        break;
    }
  }

  const grayOrder = await orderMasterService.findOneGrayOrder({
    where: {
      id: saleChllan.gray_order_id,
    },
  });

  let grayOrder_obj = {
    pending_taka:
      Number(grayOrder.pending_taka) + Number(saleChllan.total_taka),
    pending_meter:
      Number(grayOrder.pending_meter) + Number(saleChllan.total_meter),
    delivered_taka: +grayOrder.delivered_taka - +saleChllan.total_taka,
    delivered_meter: +grayOrder.delivered_meter - +saleChllan.total_meter,
    status:
      Number(grayOrder.pending_meter) + Number(saleChllan.total_meter) >= 0
        ? "pending"
        : "complete",
  };

  await orderMasterService.updateGrayOrder(grayOrder_obj, {
    where: {
      id: saleChllan.gray_order_id,
      company_id,
    },
  });

  await orderMasterService.updateGrayOrder(grayOrder_obj, {
    where: {
      id: grayOrder.id,
      company_id,
    },
  });

  await models.sale_challans.destroy({
    where: {
      id: req.params.id,
    },
  });

  res.locals.message = "Sale challan deleted successfully";
  res
    .status(200)
    .json(new ApiResponse(200, {}, "Sale challan deleted successfully"));
});

const getLastSaleChallanInvoiceNo = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const is_gray = req.query.is_gray;
  const saleChallan = await models.sale_challans.findOne({
    where: {
      company_id,
      is_gray: is_gray === "true" || is_gray === 1 ? 1 : 0,
    },
    order: [["id", "DESC"]],
  });
  res
    .status(200)
    .json(
      new ApiResponse(200, { saleChallan }, "Sale challan created successfully")
    );
});

const getTakaBasedOnChallanType = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const taka_no = req.query.taka_no;
  const { sale_challan_type } = req.body;
  const quality_id = req.query.quality_id;

  if (!taka_no) {
    throw new ApiError(400, "Taka no is required");
  }

  let takaDetail = null;
  if (sale_challan_type.includes("job")) {
    takaDetail = await models.job_challan_detail.findOne({
      where: {
        company_id,
        taka_no,
      },
      include: {
        model: models.job_taka_challan,
        where: {
          quality_id,
        },
      },
    });

    if (takaDetail) {
      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            { ...takaDetail.dataValues, model: "job" },
            "Sale challan created successfully"
          )
        );
    }
  }

  if (sale_challan_type.includes("purchase/trading")) {
    takaDetail = await models.purchase_challan_detail.findOne({
      where: {
        company_id,
        taka_no,
      },
      include: {
        model: models.purchase_taka_challan,
        where: {
          quality_id,
        },
      },
    });

    if (takaDetail) {
      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            { ...takaDetail.dataValues, model: "purchase/trading" },
            "Sale challan created successfully"
          )
        );
    }
  }

  if (sale_challan_type.includes("taka(inhouse)")) {
    takaDetail = await models.inhouse_production.findOne({
      where: {
        company_id,
        taka_no,
        quality_id,
      },
    });

    if (takaDetail) {
      return res
        .status(200)
        .json(
          new ApiResponse(
            200,
            { ...takaDetail.dataValues, model: "taka(inhouse)" },
            "Sale challan created successfully"
          )
        );
    }
  }

  if (!takaDetail) {
    throw new ApiError(404, "Taka no not found");
  }

  res
    .status(200)
    .json(
      new ApiResponse(200, { takaDetail }, "Sale challan created successfully")
    );
});

const createSaleChallanBill = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const bill_id = req.body.bill_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "sale-challan-bill",
    user_id,
    company_id,
    opration: "create",
  });

  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const saleChallanBillSchema = Joi.object({
    e_way_bill_no: Joi.string().optional().allow(null),
    sale_challan_id: Joi.number().integer().optional(),
    rate: Joi.number().precision(2).optional(),
    amount: Joi.number().precision(2).optional(),
    discount_value: Joi.number().precision(2).optional(),
    discount_amount: Joi.number().precision(2).optional(),
    SGST_value: Joi.number().precision(2).optional(),
    SGST_amount: Joi.number().precision(2).optional(),
    CGST_value: Joi.number().precision(2).optional(),
    CGST_amount: Joi.number().precision(2).optional(),
    IGST_value: Joi.number().precision(2).optional(),
    IGST_amount: Joi.number().precision(2).optional(),
    TCS_value: Joi.number().precision(2).optional(),
    TCS_amount: Joi.number().precision(2).optional(),
    round_off_amount: Joi.number().precision(2).optional(),
    day_date: Joi.date().optional(),
    net_amount: Joi.number().precision(2).optional(),
    createdAt: Joi.date().optional(),
  });

  const { value, error } = saleChallanBillSchema.validate(req.body);
  if (error) {
    throw new ApiError(400, error.message);
  }

  if (value.sale_challan_id) {
    const saleChallan = await models.sale_challans.findOne({
      where: {
        id: value.sale_challan_id,
        company_id,
      },
    });
    if (!saleChallan) {
      throw new ApiError(400, "Invalid sale challan id");
    }
  }

  if (
    bill_id &&
    (await models.bills.findOne({ where: { id: bill_id, company_id } }))
  ) {
    await models.sale_bills.update(
      { ...value, created_by: user_id, company_id },
      {
        where: {
          id: bill_id,
          company_id,
        },
      }
    );
  } else {
    await models.sale_bills.create({
      ...value,
      created_by: user_id,
      company_id,
    });
  }

  await models.sale_challans.update(
    { bill_status: "received" },
    {
      where: {
        id: value.sale_challan_id,
        company_id,
      },
    }
  );

  res.locals.message = "Sale challan bill created successfully";
  res
    .status(200)
    .json(new ApiResponse(200, {}, "Sale challan bill created successfully"));
});

const createSaleChallanReturn = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "sale_challan_return",
    opration: "create",
    user_id,
    company_id,
  });
  if (!permission) {
    throw new ApiError(
      403,
      "You don't have per mission to create purchase taka return"
    );
  }

  const retrunTakaSchema = Joi.object({
    sale_challan_id: Joi.number().integer().required(),
    sale_challan_detail_ids: Joi.array()
      .required()
      .items(Joi.number().integer().required()),
    createdAt: Joi.date().required(),
    // supplier_name : Joi.string().required(),
    quality_id: Joi.number().integer().required(),
    party_id: Joi.number().integer().required(),
  });

  const { value, error } = retrunTakaSchema.validate(req.body);
  if (error) {
    throw new ApiError(400, error.details[0].message);
  }
  const transaction = await models.sequelize.transaction();
  const retrunTaka = await models.sale_challan_return.create(
    {
      ...value,
      company_id,
      created_by: user_id,
    },
    { transaction }
  );

  const saleChallan = await models.sale_challans.findOne(
    {
      where: {
        id: value.sale_challan_id,
        company_id,
      },
      include: [
        {
          model: models.sale_challan_types,
        },
        {
          model: models.sale_challan_details,
        },
        {
          model: models.users,
          as: "broker",
        },
        {
          model: models.users,
          as: "vehicle",
          include: {
            model: models.vehicles,
          },
        },
        {
          model: models.inhouse_quality,
        },
        {
          model: models.gray_orders,
        },
        {
          model: models.supplier,
          include: [
            {
              model: models.users,
              as: "user",
            },
          ],
        },
        {
          model: models.sale_bills,
        },
        {
          model: models.users,
          as: "party",
          include: {
            model: models.parties,
          },
        },
      ],
    },
    { transaction }
  );

  if (!saleChallan) {
    throw new ApiError(400, "Invalid sale challan id");
  }

  let totalMeter = 0;
  for (let item of value.sale_challan_detail_ids) {
    const saleChallanDetail = await models.sale_challan_details.findOne({
      where: {
        id: item,
        company_id,
        is_returned: true,
      },
    });

    if (saleChallanDetail) {
      throw new ApiError(400, "Sale challan detail already returned");
    }
    await models.sale_challan_details.update(
      { is_returned: true, sale_challan_return_id: retrunTaka.id },
      { where: { id: item, company_id }, transaction }
    );
    const saleChllanDetail = await models.sale_challan_details.findOne({
      where: {
        id: item,
        company_id,
      },
    });

    totalMeter = totalMeter + saleChllanDetail.meter;
    let payload = {
      in_stock: true,
      sale_challan_id: null,
    };

    let updateCondition = {
      taka_no: saleChllanDetail.taka_no,
      company_id,
    };
    switch (saleChllanDetail.model) {
      case "job":
        await models.job_challan_detail.update(payload, {
          where: updateCondition,
          transaction,
        });
        break;
      case "purchase/trading":
        await models.purchase_challan_detail.update(payload, {
          where: updateCondition,
          transaction,
        });
        break;
      case "taka(inhouse)":
        await models.inhouse_production.update(payload, {
          where: updateCondition,
          transaction,
        });
        break;
      default:
        break;
    }
  }

  const creditNoteNumber = await accountService.getLastCreditNoteNumber(
    company_id,
    transaction
  );
  let rate = saleChallan?.sale_bill?.rate;
  let amount = (Number(saleChallan?.sale_bill?.rate) || 0) * totalMeter;
  const discount_value = saleChallan?.gray_order?.discount;
  const discount_amount = (discount_value * amount) / 100;

  amount = +amount - +discount_amount;

  const SGST_value = saleChallan?.sale_bill?.SGST_value;
  const IGST_value = saleChallan?.sale_bill?.IGST_value;
  const CGST_value = saleChallan?.sale_bill?.CGST_value;
  const TCS_value = saleChallan?.sale_bill?.TCS_value;

  let billReturnInfo = calculateFinalNetAmount(
    amount,
    SGST_value,
    CGST_value,
    IGST_value,
    TCS_value || 0,
    0
  );

  const creditNoteObject = {
    company_id,
    created_by: user_id,
    credit_note_number: creditNoteNumber,
    credit_note_type: CREDIT_NOTE_TYPE.SALE_RETURN,
    bill_id: saleChallan?.sale_bill?.id,
    model: "sale_bills",
    sale_challan_id: saleChallan.id,
    quality_id: value.quality_id,
    gray_order_id: saleChallan.gray_order_id,
    party_id: saleChallan.party_id,
    sale_return_id: retrunTaka.id,
    hsn_no: saleChallan.inhouse_quality.vat_hsn_no,
    total_taka: value.sale_challan_detail_ids.length,
    total_meter: totalMeter,
    quantity: null,
    amount,
    invoice_no: saleChallan?.sale_bill?.invoice_no,
    discount_value: discount_value,
    discount_amount: discount_amount,
    SGST_value: saleChallan?.sale_bill?.SGST_value,
    SGST_amount: billReturnInfo?.sgstAmount,
    CGST_value: saleChallan?.sale_bill?.CGST_value,
    CGST_amount: billReturnInfo?.cgstAmount,
    IGST_value: saleChallan?.sale_bill?.IGST_value,
    IGST_amount: billReturnInfo?.igstAmount,
    yarn_sale_challan_id: null,
    yarn_sale_retrun_id: null,
    round_off_amount: null,
    net_amount: billReturnInfo?.roundedNetAmount,
    round_off_amount: billReturnInfo?.roundOffValue,
    net_rate: null,
    rate,
    tcs_value: TCS_value || 0,
    tcs_amount: billReturnInfo?.tcsAmount,
    invoice_no: saleChallan.challan_no,
    particular_name: "Sale challan return",
    extra_tex_value: null,
    extra_tex_amount: null,
    supplier_id: saleChallan.supplier_id,
  };

  await models.credit_notes.create(creditNoteObject, { transaction });

  await transaction.commit();

  res.locals.message = "Sale challan return created successfully";
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        retrunTaka,
        "Sale challan return created successfully"
      )
    );
});

const deleteSaleChallanReturn = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "sale_challan_return",
    opration: "create",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(
      403,
      "You don't have per mission to delete purchase taka return"
    );
  }
  const { id } = req.query;

  const saleChhalanDetails = await models.sale_challan_return.findAll({
    where: { sale_challan_return_id: id, company_id },
  });

  if (!saleChhalanDetails) {
    throw new ApiError(404, "Sale challan return not found");
  }

  for (let item of value.saleChhalanDetails) {
    await models.sale_challan_details.update(
      { is_returned: false, sale_challan_return_id: null },
      { where: { id: item.id } }
    );
    let payload = {
      in_stock: false,
      sale_challan_id: item.sale_challan_id,
    };

    let updateCondition = {
      taka_no: item.taka_no,
      company_id,
    };
    switch (item.model) {
      case "job":
        await models.job_challan_detail.update(payload, {
          where: updateCondition,
        });
        break;
      case "purchase/trading":
        await models.purchase_challan_detail.update(payload, {
          where: updateCondition,
        });
        break;
      case "taka(inhouse)":
        await models.inhouse_production.update(payload, {
          where: updateCondition,
        });
        break;
      default:
        break;
    }
  }

  if (!saleChallanReturn) {
    throw new ApiError(404, "Sale challan return not found");
  }

  await models.sale_challan_return.destroy({ where: { id, company_id } });
  res.locals.message = "Sale challan return deleted successfully";
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Sale challan return deleted successfully"));
});

const getSaleChallanReturnList = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;

  let {
    page,
    pageSize,
    supplier_name,
    party_id,
    quality_id,
    from_date,
    to_date,
    sortOn,
    sortOrder,
  } = req.query;

  const condition = {
    company_id,
  };
  const takaCondition = {};
  const partyCondition = {};

  sortOn = sortOn ? sortOn : "id";
  sortOrder = sortOrder ? sortOrder : "DESC";

  if (supplier_name) {
    condition.supplier_name = supplier_name;
  }

  if (party_id) {
    partyCondition.party_id = party_id;
  }

  if (quality_id) {
    condition.quality_id = quality_id;
  }

  if (from_date && to_date) {
    condition.createdAt = createDateRange(from_date, to_date);
  }

  const query = {
    where: condition,
    include: [
      {
        model: models.sale_challans,
        where: partyCondition,
        required: true,
        include: [
          {
            model: models.sale_challan_types,
          },
          {
            model: models.sale_challan_details,
          },
          {
            model: models.users,
            as: "broker",
          },
          {
            model: models.inhouse_quality,
          },
          {
            model: models.gray_orders,
          },
          {
            model: models.supplier,
            include: [
              {
                model: models.users,
                as: "user",
              },
            ],
          },
          {
            model: models.users,
            as: "party",
            include: {
              model: models.parties,
            },
          },
        ],
      },
      {
        model: models.credit_notes,
      },
    ],
    distinct: true,
  };

  const list = await models.sale_challan_return.findAll({
    ...query,
    order: [[sortOn, sortOrder]],
  });
  const count = await models.sale_challan_return.count({ ...query });

  let StartIndex = page * pageSize;
  let endIndex = StartIndex + pageSize;
  let rows = list.slice(StartIndex, endIndex);

  let { total_sale, retrun_meter } = list.reduce(
    (acc, curr) => {
      let details = curr?.sale_challan?.sale_challan_details || [];

      console.log(details);

      for (let item of details) {
        if (item?.is_returned) {
          acc.retrun_meter += item?.meter;
        }
      }

      acc.total_sale = acc.total_sale + (curr?.sale_challan?.total_meter ?? 0);

      return acc;
    },
    {
      total_sale: 0,
      retrun_meter: 0,
    }
  );

  if (!rows) {
    return res
      .status(200)
      .json(new ApiResponse(200, { rows, count }, "No data found"));
  }
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { rows, count, total_sale, retrun_meter },
        "Purchase taka return list fetch successfully"
      )
    );
});

const getSaleChallanReturnById = catchAsync(async (req, res) => {
  const id = req.params.id;
  const company_id = req.query.company_id;

  const condition = {
    company_id,
    id,
  };

  const retrunTakaDetail = await models.sale_challan_return.findOne({
    where: condition,
    include: [
      {
        model: models.sale_challans,
        include: [
          {
            model: models.sale_challan_types,
          },
          {
            model: models.sale_challan_details,
          },
          {
            model: models.users,
            as: "broker",
          },
          {
            model: models.inhouse_quality,
          },
          {
            model: models.gray_orders,
          },
          {
            model: models.supplier,
            include: [
              {
                model: models.users,
                as: "user",
              },
            ],
          },
          {
            model: models.users,
            as: "party",
            include: {
              model: models.parties,
            },
          },
        ],
      },
    ],
  });

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        retrunTakaDetail,
        "Purchase taka return detail fetch successfully"
      )
    );
});

module.exports = {
  createYarnSale,
  updateYarnSale,
  getYarnSaleList,
  getYarnSaleById,
  deleteYarnSale,
  createYarnSaleBill,
  getYarnSaleByIdBill,
  getYarnSaleListBill,

  createJobWork,
  updateJobWork,
  getJobWorkList,
  getJobWorkById,
  deleteJobWork,

  createJobWorkBill,
  getJobWorkByIdBill,
  getJobWorkListBill,
  getLastJobWorkChallanNo,

  createBeamSale,
  updateBeamSale,
  getBeamSaleList,
  getBeamSaleById,
  deleteBeamSale,

  createJobGraySaleBill,
  JobGraySaleBillList,
  JobGraySaleBillById,

  createSaleBill,
  SaleBillList,
  SaleBillById,
  deleteSaleBill,
  deleteJobGraySaleBill,

  createBeamSaleBill,
  getBeamSaleListBill,
  getBeamSaleByIdBill,
  getLastYarnSaleChallanNo,
  createYarnSaleReturn,
  getLastJobGrayBillOrderInvoiceNo,
  getLastSaleBillInvoiceNo,
  saleBillExist,
  grayJobBillExist,
  createSaleChallan,
  updateSaleChallan,
  SaleChallanList,
  SaleChallanById,
  deleteSaleChallan,
  getLastSaleChallanInvoiceNo,
  getTakaBasedOnChallanType,
  createSaleChallanBill,
  createSaleChallanReturn,
  getSaleChallanReturnList,
  getSaleChallanReturnById,
  deleteSaleChallanReturn,
  createBeamSaleChallanReturn,
  getLastBeamSaleChallanNo,
  createYarnSaleManuallyBill,
};
