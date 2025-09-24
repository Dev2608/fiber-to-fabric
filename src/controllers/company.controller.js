const Joi = require("joi");
const models = require("../models");
const catchAsync = require("../utils/catchAsync");
const { companyService } = require("../services");
const ApiError = require("../utils/apiError");
const { ApiResponse } = require("../utils/apiResponse");
const { Op, where } = require("sequelize");
const { COMPANY_TYPE, BANK_ACCOUNT_TYPE } = require("../constants/vars");
const { getPaymentStatementVoucherNo } = require("../services/company.service");
const numberToWords = require("number-to-words");
const moment = require("moment");
const { generatePDF, sendEmail, renderHTML } = require("../utils/emailUtils");
const { log } = require("async");
const { createDateRange } = require("../utils/fromAndToParser");

const createCompany = catchAsync(async (req, res) => {
  if (req.user.role_id !== 1) {
    if (!req.query.company_id) {
      throw new ApiError(400, "Please provide company id");
    }
    const permission = await permissionController.checkPermissionGranted({
      sub_module: "company",
      opration: "create",
      user_id: req.user.id,
      company_id: req.query.company_id,
    });

    if (!permission) {
      throw new ApiError(403, "you don't have permission to create company");
    }
  }
  const companySchema = Joi.object({
    gst_no: Joi.string().allow(null),
    owner_name: Joi.string().allow(null),
    company_name: Joi.string().allow(null),
    owner_mobile: Joi.string().allow(null),
    pancard_no: Joi.string().allow(null),
    adhar_no: Joi.string().allow(null),
    company_unit: Joi.string().allow(null),
    bill_number_format: Joi.string().allow(null),
    company_email: Joi.string().allow(null),
    company_contact: Joi.string().allow(null),
    address_line_1: Joi.string().allow(null),
    address_line_2: Joi.string().allow(null),
    country: Joi.string().allow(null),
    state: Joi.string().allow(null),
    city: Joi.string().allow(null),
    pincode: Joi.string().allow(null),
    bill_title: Joi.string().allow(null),
    bank_name: Joi.string().allow(null),
    account_number: Joi.string().allow(null),
    ifsc_code: Joi.string().allow(null),
    company_types: Joi.array()
      .items(Joi.string().valid(...COMPANY_TYPE))
      .optional(),
    signature_url: Joi.string().allow(null),
    company_logo_url: Joi.string().allow(null),
    account_type: Joi.string().allow(null).valid("SAVINGS", "CURRENT", "CC"),
  });

  let { value, error } = companySchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  const company = await companyService.createCompany({
    ...value,
    user_id: req.user.id,
  });

  if (value.company_types) {
    const companyType = await companyService.createCompanyType(
      value.company_types.map((type) => ({
        company_type: type,
        company_id: company.id,
      }))
    );
    company.dataValues.company_types = companyType;
  }

  if (!company) {
    throw new ApiError(
      401,
      "company creation failed due to internal server error"
    );
  }

  // add bank details
  if (value.bank_name && value.account_number) {
    const existCompany = await companyService.findOneCompanyBankDetail({
      where: {
        bank_name: value.company_name,
        company_id: company.id,
        account_number: value.account_number,
      },
    });

    if (!existCompany) {
      const companyBank = await companyService.createBankDetails({
        company_id: company.id,
        created_by: req.user.id,
        account_type: "saving",
        ...value,
      });
    }
  }
  res.locals.message = `${value.company_name} created successfully`;
  res
    .status(200)
    .json(new ApiResponse(200, company, "Company created successfully."));
});

const updateCompany = catchAsync(async (req, res) => {
  const companySchema = Joi.object({
    gst_no: Joi.string().allow(null),
    owner_name: Joi.string().allow(null),
    company_name: Joi.string().allow(null),
    owner_mobile: Joi.string().allow(null),
    pancard_no: Joi.string().allow(null),
    adhar_no: Joi.string().allow(null),
    company_unit: Joi.string().allow(null),
    bill_number_format: Joi.string().allow(null),
    company_email: Joi.string().allow(null),
    company_contact: Joi.string().allow(null),
    address_line_1: Joi.string().allow(null),
    address_line_2: Joi.string().allow(null),
    country: Joi.string().allow(null),
    state: Joi.string().allow(null),
    city: Joi.string().allow(null),
    pincode: Joi.string().allow(null),
    bill_title: Joi.string().allow(null),
    bank_name: Joi.string().allow(null),
    account_number: Joi.string().allow(null),
    ifsc_code: Joi.string().allow(null),
    bhidan_of_month: Joi.number().allow(null),
    company_type: Joi.string().allow(null),
    signature_url: Joi.string().allow(null),
    company_logo_url: Joi.string().allow(null),
    account_type: Joi.string()
      .allow(null)
      .valid(...BANK_ACCOUNT_TYPE),
    company_types: Joi.array()
      .items(Joi.string().valid(...COMPANY_TYPE))
      .optional(),
    is_active: Joi.boolean().optional(),
    year_limit: Joi.number().optional(),
    month_limit: Joi.number().optional(),
  });

  let { value, error } = companySchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  const company = await companyService.updateCompany(value, {
    where: { id: req.params.id, user_id: req.user.id, deletedAt: null },
  });

  if (value.company_types) {
    await companyService.deleteCompanyType({
      where: { company_id: req.params.id },
    });
    const companyType = await companyService.createCompanyType(
      value.company_types.map((type) => ({
        company_type: type,
        company_id: req.params.id,
      }))
    );
    company.dataValues.company_types = companyType;
  }

  if (value.bank_name && value.account_number) {
    const existCompany = await companyService.findOneCompanyBankDetail({
      where: {
        bank_name: value.company_name,
        company_id: company.id,
        account_number: value.account_number,
      },
    });

    if (!existCompany) {
      const companyBank = await companyService.createBankDetails({
        company_id: company.id,
        created_by: req.user.id,
        ...value,
      });
    }
  }
  res.locals.message = `${company.company_name} updated successfully`;
  res.status(200).json(new ApiResponse(200, "Company updated successfully."));
});

const getCompany = catchAsync(async (req, res) => {
  const company_id = req.params.id;

  const company = await companyService.findOneCompany({
    where: {
      id: company_id,
      deletedAt: null,
      user_id: req.user.id,
    },
    include: [
      {
        model: models.company_types,
      },
      {
        model: models.company_bank_details,
      },
    ],
  });

  if (!company) {
    res.status(404).json(new ApiResponse(404, "no company found"));
  }

  let account_type =
    company.dataValues.company_bank_details[
      company.dataValues.company_bank_details.length - 1
    ].dataValues.account_type;

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { ...company.dataValues, account_type },
        "match company found"
      )
    );
});

const deleteCompany = catchAsync(async (req, res) => {
  const company_id = req.params.id;
  const currentTime = new Date();
  const response = await companyService.updateCompany(
    { deletedAt: currentTime },
    { where: { id: company_id, user_id: req.user.id } }
  );

  if (!response) {
    throw new ApiError(401, "company deleted fail");
  }
  res.locals.message = `${response.company_name} company deleted successfully`;
  res.status(200).json(new ApiResponse(200, "given company deleted"));
});

const getCompanies = catchAsync(async (req, res) => {
  let { page, pageSize, search, sortOn, sortOrder } = req.query;
  page = +page;
  pageSize = +pageSize;

  let companyCondtion = {
    user_id: req.user.id,
    deletedAt: null,
  };

  if (req.user.role_id !== 1) {
    companyCondtion = {
      id: req.user.company_id,
      deletedAt: null,
    };
  } else {
    companyCondtion = {
      user_id: req.user.id,
      deletedAt: null,
    };
  }

  if (sortOn && sortOrder) {
    sortOn = sortOn;
    sortOrder = sortOrder;
  } else {
    sortOn = "id";
    sortOrder = "ASC";
  }
  if (search) {
    companyCondtion[Op.or] = {
      [Op.or]: [
        { gst_no: { [Op.like]: `%${search}%` } },
        { owner_name: { [Op.like]: `%${search}%` } },
        { company_name: { [Op.like]: `%${search}%` } },
        { owner_mobile: { [Op.like]: `%${search}%` } },
        { pancard_no: { [Op.like]: `%${search}%` } },
        { adhar_no: { [Op.like]: `%${search}%` } },
        { company_unit: { [Op.like]: `%${search}%` } },
        { bill_number_format: { [Op.like]: `%${search}%` } },
        { company_email: { [Op.like]: `%${search}%` } },
        { company_contact: { [Op.like]: `%${search}%` } },
        { address_line_1: { [Op.like]: `%${search}%` } },
        { address_line_2: { [Op.like]: `%${search}%` } },
        { country: { [Op.like]: `%${search}%` } },
        { state: { [Op.like]: `%${search}%` } },
        { city: { [Op.like]: `%${search}%` } },
        { pincode: { [Op.like]: `%${search}%` } },
        { bill_title: { [Op.like]: `%${search}%` } },
        { bank_name: { [Op.like]: `%${search}%` } },
        { account_number: { [Op.like]: `%${search}%` } },
        { ifsc_code: { [Op.like]: `%${search}%` } },
        { company_type: { [Op.like]: `%${search}%` } },
      ],
    };
  }

  const { rows, count } = await companyService.getAllCompany(
    {
      where: companyCondtion,
      distinct: true,
      include: [
        {
          model: models.company_types,
        },
        {
          model: models.company_bank_details,
        },
      ],
      order: [[sortOn, sortOrder]],
    },
    { page, pageSize }
  );

  if (!count) {
    res.status(200).json(
      new ApiResponse(
        200,
        {
          rows,
          count,
          page,
          pageSize,
          total_page: Math.ceil(Number(count / pageSize)),
        },
        "company found successfully"
      )
    );
  }

  res.status(200).json(
    new ApiResponse(
      200,
      {
        rows,
        count,
        page,
        pageSize,
        total_page: Math.ceil(Number(count / pageSize)),
      },
      "company found successfully"
    )
  );
});

const createBankDetails = catchAsync(async (req, res) => {
  const { company_id } = req.query;
  if (!company_id) {
    throw new ApiError(400, "Please provide company id");
  }
  if (req.user.role_id !== 1) {
    if (!req.query.company_id) {
      throw new ApiError(400, "Please provide company id");
    }
    const permission = await permissionController.checkPermissionGranted({
      sub_module: "company",
      opration: "create",
      user_id: req.user.id,
      company_id: req.query.company_id,
    });

    if (!permission) {
      throw new ApiError(403, "you don't have permission to create company");
    }
  }
  const t = await models.sequelize.transaction();

  const companySchema = Joi.object({
    bank_name: Joi.string().required(),
    account_number: Joi.string().required(),
    ifsc_code: Joi.string().required(),
    account_type: Joi.string()
      .valid(...BANK_ACCOUNT_TYPE)
      .required(),
    is_active: Joi.boolean().default(true).optional(),
  });

  let { value, error } = companySchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  const existingBank = await companyService.findOneCompanyBankDetail({
    where: {
      account_number: value.account_number,
      company_id: company_id,
    },
  });

  if (existingBank) {
    throw new ApiError(401, "Account number already exist");
  }
  const companyBank = await companyService.createBankDetails({
    ...value,
    created_by: req.user.id,
    company_id,
  });
  await t.commit();

  res.locals.message = "Bank details added successfully";
  res
    .status(200)
    .json(
      new ApiResponse(200, { companyBank }, "Bank details added successfully.")
    );
});

const getCompanyBankDetail = catchAsync(async (req, res) => {
  const { company_id, page, pageSize } = req.query;
  if (!company_id) {
    throw new ApiError(400, "Please provide company id");
  }
  const company = await companyService.findAllCompanyBankDetail(
    {
      where: {
        company_id,
      },
      order: [["id", "DESC"]],
    },
    {
      page,
      pageSize,
    }
  );
  if (!company) {
    throw new ApiError(400, "Company not found");
  }
  res
    .status(200)
    .json(new ApiResponse(200, company, "Company found successfully."));
});

const getCompanyBankDetailById = catchAsync(async (req, res) => {
  const { company_id } = req.query;
  const { id } = req.params;
  const company = await companyService.findOneCompanyBankDetail({
    where: {
      id,
    },
  });
  if (!company) {
    throw new ApiError(400, "Company not found");
  }
  res
    .status(200)
    .json(new ApiResponse(200, company, "Company found successfully."));
});

const updateBankDetails = catchAsync(async (req, res) => {
  const { company_id } = req.query;
  if (!company_id) {
    throw new ApiError(400, "Please provide company id");
  }
  if (req.user.role_id !== 1) {
    if (!req.query.company_id) {
      throw new ApiError(400, "Please provide company id");
    }
    const permission = await permissionController.checkPermissionGranted({
      sub_module: "company",
      opration: "update",
      user_id: req.user.id,
      company_id: req.query.company_id,
    });

    if (!permission) {
      throw new ApiError(403, "You don't have permission to create company");
    }
  }
  const t = await models.sequelize.transaction();

  const companySchema = Joi.object({
    bank_name: Joi.string().optional(),
    account_number: Joi.string().optional(),
    ifsc_code: Joi.string().optional(),
    account_type: Joi.string()
      .valid(...BANK_ACCOUNT_TYPE)
      .optional(),
    is_active: Joi.boolean().optional(),
  });

  let { value, error } = companySchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  const existingBank = await companyService.findOneCompanyBankDetail({
    where: {
      id: req.params.id,
    },
  });

  if (!existingBank) {
    throw new ApiError(401, "No bank detail found");
  }
  const companyBank = await companyService.updateCompanyBankDetail(
    { ...value, created_by: req.user.id },
    { where: { id: req.params.id } },
    t
  );
  await t.commit();

  res.locals.message = "Bank details updated successfully";
  res
    .status(200)
    .json(
      new ApiResponse(200, { companyBank }, "Bank details updated successfully")
    );
});

const deleteCompanyBankDetail = catchAsync(async (req, res) => {
  const { company_id } = req.query;
  if (!company_id) {
    throw new ApiError(400, "Please provide company id");
  }
  if (req.user.role_id !== 1) {
    if (!req.query.company_id) {
      throw new ApiError(400, "Please provide company id");
    }
    const permission = await permissionController.checkPermissionGranted({
      sub_module: "company",
      opration: "delete",
      user_id: req.user.id,
      company_id: req.query.company_id,
    });

    if (!permission) {
      throw new ApiError(403, "You don't have permission to create company");
    }
  }

  const t = await models.sequelize.transaction();

  const companyBank = await companyService.deleteCompanyBankDetail({
    where: {
      id: req.params.id,
    },
  });

  await t.commit();
  res.locals.message = "Bank details deleted successfully";
  res
    .status(200)
    .json(
      new ApiResponse(200, companyBank, "Company bank deleted successfully.")
    );
});

const createCompanyPartner = catchAsync(async (req, res) => {
  const companySchema = Joi.object({
    first_name: Joi.string().allow(null),
    last_name: Joi.string().allow(null),
    ratio: Joi.number().allow(null).max(100),
    capital: Joi.number().allow(null),
    company_id: Joi.number().required(),
    type: Joi.string().valid("PARTNER", "PROPRIETOR").required(),
  });

  let { value, error } = companySchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  const companyPartner = await companyService.createCompanyPartner({
    ...value,
  });

  if (!companyPartner) {
    throw new ApiError(
      401,
      "Company partner creation failed due to internal server error"
    );
  }

  res.locals.message = `${value.first_name} ${
    value.last_name ? value.last_name : ""
  } partner added successfully`;
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        companyPartner,
        "Company partner created successfully."
      )
    );
});

const getCompanyPartner = catchAsync(async (req, res) => {
  const company_id = req.params.id;
  const type = req.query.type;
  let { page, pageSize } = req.query;

  const companyPartners = await companyService.findAllCompanyPartner(
    {
      where: {
        company_id: company_id,
        type,
      },
      order: [["id", "DESC"]],
    },
    { page, pageSize }
  );

  if (!companyPartners) {
    res.status(404).json(new ApiResponse(404, "No company found"));
  }

  res
    .status(200)
    .json(new ApiResponse(200, companyPartners, "Match company found"));
});

const updateCompanyPartner = catchAsync(async (req, res) => {
  const partner_id = req.params.id;
  const companySchema = Joi.object({
    first_name: Joi.string().allow(null),
    last_name: Joi.string().allow(null),
    ratio: Joi.number().allow(null).max(100),
    capital: Joi.number().allow(null),
    type: Joi.string().valid("PARTNER", "PROPRIETOR").required(),
  });

  let { value, error } = companySchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  const partnerExist = await companyService.findOneCompanyPartner({
    where: { id: partner_id },
  });
  if (!partnerExist) {
    throw new ApiError(404, "partner not found");
  }

  const udpatePartner = await companyService.updateCompanyPartner(value, {
    where: { id: partner_id },
  });
  res.locals.message = `${partnerExist.first_name} ${
    partnerExist.last_name ? partnerExist.last_name : ""
  } partner updated successfully`;
  res
    .status(200)
    .json(new ApiResponse(200, udpatePartner, "Partner updated successfully"));
});

const deleteCompanyPartner = catchAsync(async (req, res) => {
  const partner_id = req.params.id;

  const partnerExist = await companyService.findOneCompanyPartner({
    where: { id: partner_id },
  });
  if (!partnerExist) {
    throw new ApiError(404, "partner not found");
  }
  const udpatePartner = await companyService.deleteCompanyPartner({
    where: { id: partner_id },
  });
  res.locals.message = `${partnerExist.first_name} ${
    partnerExist.last_name ? partnerExist.last_name : ""
  } partner deleted successfully`;
  res
    .status(200)
    .json(new ApiResponse(200, udpatePartner, "Partner deleted successfully"));
});

const updateCompanyOpeningBalance = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  const user_id = req.user.id;

  const openingBalanceSchema = Joi.object().keys({
    bank_id: Joi.number().integer().positive().required(),
    limit: Joi.number().allow(null),
    is_add: Joi.boolean().allow(null),
    account_type: Joi.string().valid("cc/od", "current").allow(null),
    current_value: Joi.number().allow(null),
    createdAt: Joi.date().allow(null),
  });

  let { value, error } = openingBalanceSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  const bankDetail = await models.company_bank_details.findOne({
    where: { id: value.bank_id, company_id },
  });

  if (!bankDetail) {
    throw new ApiError(404, "Bank details not found");
  }

  let balance = 0;
  switch (value.account_type) {
    case "cc/od":
      balance = value.is_add
        ? value.current_value + value.limit
        : -Math.abs(value.current_value - value.limit);
      break;
    case "current":
      balance = value.current_value;
      break;
    default:
      break;
  }

  await models.company_bank_details.update(
    {
      balance,
    },
    {
      where: { id: value.bank_id, company_id },
    }
  );

  const voucherNo = await getPaymentStatementVoucherNo(company_id);
  const passbookAudit = await models.passbook_audit.create({
    company_id,
    created_by: user_id,
    is_withdraw: false,
    company_bank_id: value.bank_id,
    particular_type: "OPENING BALANCE",
    cheque_date: new Date(),
    voucher_no: voucherNo,
    voucher_date: new Date(),
    amount: balance,
    is_one_way: false,
    is_verified: true,
    passbook_entry: true,
    balance: bankDetail.balance,
  });

  await models.opening_balance_audit.create({
    ...value,
    amount: bankDetail.balance,
    company_id,
    passbook_audit_id: passbookAudit.id,
    created_by: user_id,
  });

  res.locals.message = "Opening balance updated successfully";
  res
    .status(200)
    .json(new ApiResponse(200, {}, "Opening balance updated successfully"));
});

const sendBillsInEmails = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  const bill_id = req.query.bill_id;
  const model = req.query.model;
  const email = req.body.email;

  const todayStart = moment().startOf("day").toDate();
  const todayEnd = moment().endOf("day").toDate();
  const EMAIL_SEND_LIMIT = 50;

  const getDisplayQualityName = (quality) => {
    let quality_name = quality?.quality_name;
    let quality_weight = quality?.quality_weight;
    let quality_design_no = quality?.design_no;

    //   return `${quality_name ? quality_name : ""} ( ${
    //     quality_design_no ? quality_design_no : ""
    //   } ) - ${quality_weight ? quality_weight : ""}KG`;

    return (
      `${quality_name ? quality_name : ""}` +
      `${quality_design_no ? `( ${quality_design_no} )` : ""}` +
      `${quality_weight ? ` - ${quality_weight}KG` : ""}`
    );
  };

  const getDisaplyWrapDennierName = (record) => {
    // Name format
    // Dennier/Filament (yarn febric type(yarn sub type)) - luster type - yarn color

    let yarn_dennier =
      record?.inhouse_waraping_detail?.yarn_stock_company?.yarn_denier;
    let yarn_filament =
      record?.inhouse_waraping_detail?.yarn_stock_company?.filament;
    let yarn_type =
      record?.inhouse_waraping_detail?.yarn_stock_company?.yarn_type;
    let yarn_sub_type =
      record?.inhouse_waraping_detail?.yarn_stock_company?.yarn_Sub_type;
    let luster_type =
      record?.inhouse_waraping_detail?.yarn_stock_company?.luster_type;
    let yarn_color =
      record?.inhouse_waraping_detail?.yarn_stock_company?.yarn_color;

    return `${yarn_dennier}D/${yarn_filament}F (${yarn_type}(${yarn_sub_type}))-${luster_type}-${yarn_color}`;
  };

  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  // If the current month is April (3) or later, financial year starts this year
  // Otherwise, it starts the previous year
  const startYear = currentMonth >= 3 ? currentYear : currentYear - 1;
  const endYear = startYear + 1;

  let financialYearStartDate = new Date(startYear, 3, 1); // April 1
  financialYearStartDate = financialYearStartDate.toISOString().split('T')[0] ; 
  financialYearStartDate = moment(financialYearStartDate).format("YYYY-MM-DD")

  let financialYearEndDate = new Date(endYear, 2, 31);    // March 31
  financialYearEndDate = financialYearEndDate.toISOString().split('T')[0] 
  financialYearEndDate = moment(financialYearEndDate).format("YYYY-MM-DD")
  
  const emailCount = await models.email_logs.count({
    where: {
      email: email,
      status: { [Op.like]: "2%" }, // Matches status starting with '2'
      company_id: 5,
      createdAt: { [Op.between]: [todayStart, todayEnd] }, // Filters only today's records
    },
  });

  if (emailCount > 510) {
    throw new ApiError(404, "Today email send limit hit for this email");
  }

  switch (model) {
    case "job_taka_bills":
      // Job ===== Job taka bill
      let jobBillDetail = await models.job_taka_challan.findOne({
        include: [
          {
            model: models.job_challan_detail,
          },
          {
            model: models.companies,
          },
          {
            model: models.gray_orders,
          },
          {
            model: models.supplier,
            required: true,
            include: {
              model: models.users,
            },
          },
          {
            model: models.users,
            as: "broker",
          },
          {
            model: models.inhouse_quality,
          },
          {
            model: models.job_taka_bills,
            where: {
              id: bill_id,
            },
            required: true,
          },
        ],
        distinct: true,
      });
      jobBillDetail = jobBillDetail.toJSON();
      if (!jobBillDetail) {
        throw new ApiError(404, "Job bill not found");
      }
      const jobBill = jobBillDetail.job_taka_bill;
      const jobBillData = {
        supplierName: jobBillDetail?.supplier?.supplier_name,
        supplierGST: jobBillDetail?.supplier.user.gst_no,
        supplierAddress: jobBillDetail?.supplier.user.address,
        invoice_no: jobBill.invoice_no,
        companyName: jobBillDetail.company.company_name,
        companyGST: jobBillDetail.company.gst_no,
        billDate: moment(jobBill.bill_date).format("DD-MM-YYYY"),
        qualityName: getDisplayQualityName(jobBillDetail.inhouse_quality),
        qualityGroup: jobBillDetail.inhouse_quality.quality_group,
        qualityKG: jobBillDetail.inhouse_quality.quality_weight,
        challanNo: jobBillDetail.challan_no,
        total_meter: jobBillDetail.total_meter,
        total_taka: jobBillDetail.total_taka,
        net_amount_in_words: numberToWords.toWords(jobBill.net_amount),
        ...jobBill,
      };
      let job_bill_title = `Job Bill - ${jobBill?.invoice_no}`;
      let job_bill_file_name = `${jobBill?.invoice_no}_job_bill__${moment(
        new Date()
      ).format("DD-MM-YYYY")}`;
      const jobBillPDFBlob = await generatePDF(model, jobBillData);
      const jobBillBody = await renderHTML("commonEmailInfo", {
        challan_no: jobBill.invoice_no,
        toUserName: jobBillData.supplierName,
        toUserAddress: jobBillData.supplierGST,
        toUserGstNo: jobBillData.supplierAddress,
        company: jobBillDetail?.supplier?.supplier_company,
        contactNo: jobBillDetail?.supplier?.user?.mobile,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });
      let job_bill_email_response = await sendEmail({
        pdfBuffer: jobBillPDFBlob,
        to: email,
        subject: job_bill_title,
        message: "Please find the attached job bill.",
        html: jobBillBody,
        file_name: job_bill_file_name,
      });
      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: job_bill_email_response?.status,
        response: job_bill_email_response?.message,
      });
      break;
    case "purchase_taka_bills":
      // Purchase  ===== Purchase taka bill
      let purchaseBillDetail = await models.purchase_taka_challan.findOne({
        include: [
          {
            model: models.purchase_challan_detail,
          },
          {
            model: models.companies,
          },
          {
            model: models.gray_orders,
          },
          {
            model: models.supplier,
            required: true,
            include: {
              model: models.users,
            },
          },
          {
            model: models.users,
            as: "broker",
          },
          {
            model: models.inhouse_quality,
          },
          {
            model: models.purchase_taka_bills,
            where: {
              id: bill_id,
            },
            required: true,
          },
        ],
        distinct: true,
      });
      purchaseBillDetail = purchaseBillDetail.toJSON();

      if (!purchaseBillDetail) {
        throw new ApiError(404, "Purchase bill not found");
      }
      const purchaseBill = purchaseBillDetail.purchase_taka_bill;
      const purchseBillData = {
        ...purchaseBill,
        supplierName: purchaseBillDetail?.supplier?.supplier_name,
        company: purchaseBillDetail?.supplier?.supplier_company,
        supplierGST: purchaseBillDetail?.supplier.user.gst_no,
        invoice_no: purchaseBill.invoice_no,
        supplierAddress: purchaseBillDetail?.supplier.user.address,
        companyName: purchaseBillDetail.company.company_name,
        companyGST: purchaseBillDetail.company.gst_no,
        billDate: moment(purchaseBill.bill_date).format("DD-MM-YYYY"),
        qualityName: getDisplayQualityName(purchaseBillDetail.inhouse_quality),
        qualityGroup: purchaseBillDetail.inhouse_quality.quality_group,
        qualityKG: purchaseBillDetail.inhouse_quality.quality_weight,
        challanNo: purchaseBillDetail.challan_no,
        total_meter: purchaseBillDetail.total_meter,
        total_taka: purchaseBillDetail.total_taka,
        net_amount_in_words: numberToWords.toWords(purchaseBill.net_amount),
        challan_no: purchaseBill?.invoice_no,
        toUserName: purchaseBillDetail?.supplier?.supplier_name,
        toUserAddress: purchaseBillDetail?.supplier?.user?.address,
        toUserGstNo: purchaseBillDetail?.supplier?.user?.gst_nom,
        contactNo: purchaseBillDetail?.supplier?.user?.mobile,
      };
      let purchase_bill_title = `Purchase Bill - ${purchaseBill?.invoice_no}`;
      let purchase_bill_file_name = `${
        purchaseBill?.invoice_no
      }_purchase_bill_${moment(new Date()).format("DD-MM-YYYY")}`;
      const purchaseBillPDFBlob = await generatePDF(model, purchseBillData);

      const purchasaeBillBody = await renderHTML("commonEmailInfo", {
        challan_no: purchaseBill?.invoice_no,
        toUserName: purchseBillData.supplierName,
        toUserAddress: purchseBillData.supplierAddress,
        toUserGstNo: purchseBillData.supplierGST,
        company: purchaseBillDetail?.supplier?.supplier_company,
        contactNo: purchaseBillDetail?.supplier?.user?.mobile,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });

      let purchas_bill_email_send_response = await sendEmail({
        pdfBuffer: purchaseBillPDFBlob,
        to: email,
        subject: purchase_bill_title,
        message: "Please find the attached purchase bill.",
        html: purchasaeBillBody,
        file_name: purchase_bill_file_name,
      });

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: purchas_bill_email_send_response?.status,
        response: purchas_bill_email_send_response?.message,
      });
      break;
    case "job-work":
      // Sale === Job work bill related template
      let jobWorkBillDetail = await models.job_works.findOne({
        include: [
          {
            model: models.supplier,
            include: {
              model: models.users,
            },
            required: true,
          },
          {
            model: models.companies,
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
            where: {
              id: bill_id,
            },
            required: bill_id ? true : false,
          },
        ],
      });

      if (!jobWorkBillDetail) {
        throw new ApiError(404, "Job work bill not found");
      }

      jobWorkBillDetail = jobWorkBillDetail.toJSON();

      const jobWorkBill = jobWorkBillDetail.job_work_bill;
      const jobWorkBillData = {
        supplierName: jobWorkBillDetail?.supplier?.supplier_name,
        supplierCompany: jobWorkBillDetail?.supplier?.supplier_company,
        supplierGST: jobWorkBillDetail?.supplier.user.gst_no,
        invoice_no: jobWorkBill.E_way_bill_no,
        supplierAddress: jobWorkBillDetail?.supplier.user.address,
        companyName: jobWorkBillDetail.company.company_name,
        companyGST: jobWorkBillDetail.company.gst_no,
        companyPAN: jobWorkBillDetail.company.pancard_no,
        companyAcNo: jobWorkBillDetail.company.account_number,
        ifscCode: jobWorkBillDetail.company.ifsc_code,
        billDate: moment(jobWorkBill.bill_date).format("DD-MM-YYYY"),
        challanNo: jobWorkBillDetail.challan_no,
        total_meter: jobWorkBillDetail.total_meter,
        total_taka: jobWorkBillDetail.total_taka,
        vehicleNo: jobWorkBillDetail.vehicle.vehicle.vehicleNo,
        notes: jobWorkBillDetail.notes,
        yarnDenier: jobWorkBillDetail.yarn_stock_company.yarn_denier,
        yarnCount: jobWorkBillDetail.yarn_stock_company.yarn_count,
        filament: jobWorkBillDetail.yarn_stock_company.filament,
        hsnNo: jobWorkBillDetail.yarn_stock_company.hsn_no,
        yarnColor: jobWorkBillDetail.yarn_stock_company.yarn_color,
        net_amount_in_words: numberToWords.toWords(jobWorkBill.net_amount),
        quantity: jobWorkBillDetail.quantity,
        kg: jobWorkBillDetail.kg,
        ...jobWorkBill,
        ...jobWorkBillDetail,
        due_date: moment(jobWorkBill?.due_date).format("DD-MM-YYYY"),
      };

      const jobWorkBillPDFBlob = await generatePDF(model, jobWorkBillData);
      const jobWorkBillBody = await renderHTML("commonEmailInfo", {
        challan_no: jobWorkBill.E_way_bill_no,
        toUserName: jobWorkBillData.supplierName,
        toUserAddress: jobWorkBillData.supplierGST,
        toUserGstNo: jobWorkBillData.supplierAddress,
        company: jobWorkBillData?.supplier?.supplier_company,
        contactNo: jobWorkBillData?.supplier?.user?.mobile,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });
      let job_work_bill_title = `Job work bill - ${jobWorkBill.E_way_bill_no}`;
      let job_work_bill_file_name = `${
        jobWorkBill.E_way_bill_no
      }_job_work_bill__${moment(new Date()).format("DD-MM-YYYY")}`;
      let job_work_bill_email_response = await sendEmail({
        pdfBuffer: jobWorkBillPDFBlob,
        to: email,
        subject: job_work_bill_title,
        message: "Please find the attached purchase bill.",
        html: jobWorkBillBody,
        file_name: job_work_bill_file_name,
      });
      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: job_work_bill_email_response?.status,
        response: job_work_bill_email_response?.message,
      });
      break;
    case "job-work-challan":
      // Sale === Job work challan related template
      let jobWorkChallanDetails = await models.job_works.findOne({
        include: [
          {
            model: models.supplier,
            include: {
              model: models.users,
            },
            required: true,
          },
          {
            model: models.companies,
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
            where: {
              id: bill_id,
            },
            required: bill_id ? true : false,
          },
        ],
      });

      if (!jobWorkChallanDetails) {
        throw new ApiError(404, "Job work bill not found");
      }

      jobWorkChallanDetails = jobWorkChallanDetails.toJSON();

      // const jobWorkBill = jobWorkBillDetail.job_work_bill
      const jobWorkChallanData = {
        supplierName: jobWorkChallanDetails?.supplier?.supplier_name,
        supplierCompany: jobWorkChallanDetails?.supplier?.supplier_company,
        supplierGST: jobWorkChallanDetails?.supplier.user.gst_no,
        supplierAddress: jobWorkChallanDetails?.supplier.user.address,
        companyName: jobWorkChallanDetails.company.company_name,
        companyGST: jobWorkChallanDetails.company.gst_no,
        companyPAN: jobWorkChallanDetails.company.pancard_no,
        companyAcNo: jobWorkChallanDetails.company.account_number,
        ifscCode: jobWorkChallanDetails.company.ifsc_code,
        billDate: moment(jobWorkChallanDetails.createdAt).format("DD-MM-YYYY"),
        challanNo: jobWorkChallanDetails.challan_no,
        total_meter: jobWorkChallanDetails.total_meter,
        total_taka: jobWorkChallanDetails.total_taka,
        vehicleNo: jobWorkChallanDetails.vehicle.vehicle.vehicleNo,
        notes: jobWorkChallanDetails.notes,
        yarnDenier: jobWorkChallanDetails.yarn_stock_company.yarn_denier,
        yarnCount: jobWorkChallanDetails.yarn_stock_company.yarn_count,
        filament: jobWorkChallanDetails.yarn_stock_company.filament,
        hsnNo: jobWorkChallanDetails.yarn_stock_company.hsn_no,
        yarnColor: jobWorkChallanDetails.yarn_stock_company.yarn_color,
        // net_amount_in_words : numberToWords.toWords(jobWorkBill.net_amount),
        quantity: jobWorkChallanDetails.quantity,
        kg: jobWorkChallanDetails.kg,
        // due_date: moment(jobWorkBill?.due_date).format("DD-MM-YYYY"),
        ...jobWorkChallanDetails,
      };

      console.log("JOb work challan data related information");
      console.log(jobWorkChallanData);

      const jobWorkChallanPDFBlob = await generatePDF(model, {
        yarnSaleChallanDetail: {
          ...jobWorkChallanData,
        },
      });
      const jobWorkChallanBody = await renderHTML("commonEmailInfo", {
        challan_no: jobWorkChallanData.challanNo,
        toUserName: jobWorkChallanData.supplierName,
        toUserAddress: jobWorkChallanData.supplierGST,
        toUserGstNo: jobWorkChallanData.supplierAddress,
        company: jobWorkChallanDetails?.supplier?.supplier_company,
        contactNo: jobWorkChallanDetails?.supplier?.user?.mobile,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });
      let job_work_challan_bill_title = `Job work challan - ${jobWorkChallanData.challanNo}`;
      let job_work_challan_file_nmae = `${
        jobWorkChallanData.challanNo
      }_job_work_challan__${moment(new Date()).format("DD-MM-YYYY")}`;
      let job_work_challan_email_response = await sendEmail({
        pdfBuffer: jobWorkChallanPDFBlob,
        to: email,
        subject: job_work_challan_bill_title,
        message: "Please find the attached purchase bill.",
        html: jobWorkChallanBody,
        file_name: job_work_challan_file_nmae,
      });
      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: job_work_challan_email_response?.status,
        response: job_work_challan_email_response?.message,
      });
      break;
    case "purchase-challan":
      // Purchase ======= Purchase challan
      let purchaseChallanInfo = await models.purchase_taka_challan.findOne({
        where: {
          id: bill_id,
        },
        include: [
          {
            model: models.purchase_challan_detail,
          },
          {
            model: models.companies,
          },
          {
            model: models.gray_orders,
          },
          {
            model: models.supplier,
            required: true,
            include: {
              model: models.users,
            },
          },
          {
            model: models.users,
            as: "broker",
          },
          {
            model: models.inhouse_quality,
          },
        ],
        distinct: true,
      });

      purchaseChallanInfo = purchaseChallanInfo.toJSON();
      let total_taka = 0;
      let total_meter = 0;

      purchaseChallanInfo?.purchase_challan_details?.map((element) => {
        total_taka += 1;
        total_meter += +element?.meter;
      });

      let purchasChallanDetails = [];
      const purchaseChallanTakaArray = Array(12).fill(0);
      let purchase_challan_total_taka_1 = 0;
      let purchase_challan_total_meter_1 = 0;
      let purchase_challan_total_taka_2 = 0;
      let purchase_challan_total_meter_2 = 0;

      purchaseChallanTakaArray.map((element, index) => {
        try {
          purchasChallanDetails.push({
            index: index + 1,
            taka_no:
              purchaseChallanInfo?.purchase_challan_details?.[index]?.taka_no ||
              "",
            meter:
              purchaseChallanInfo?.purchase_challan_details?.[index]?.meter ||
              "",
          });
          if (purchaseChallanInfo?.purchase_challan_details?.[index]?.taka_no) {
            purchase_challan_total_taka_1 += 1;
            purchase_challan_total_meter_1 +=
              +purchaseChallanInfo?.purchase_challan_details?.[index]?.meter;
          }
        } catch (error) {
          purchasChallanDetails.push({
            index: index + 1,
            taka_no: "",
            meter: "",
          });
        }
      });

      purchaseChallanTakaArray.map((element, index) => {
        try {
          purchasChallanDetails.push({
            index: index + 12 + 1,
            taka_no:
              purchaseChallanInfo?.purchase_challan_details?.[index + 12]
                ?.taka_no || "",
            meter:
              purchaseChallanInfo?.purchase_challan_details?.[index + 12]
                ?.meter || "",
          });

          if (
            purchaseChallanInfo?.purchase_challan_details?.[index + 12]?.taka_no
          ) {
            purchase_challan_total_taka_2 += 1;
            purchase_challan_total_meter_2 +=
              +purchaseChallanInfo?.purchase_challan_details?.[index + 12]
                ?.meter;
          }
        } catch (error) {
          purchasChallanDetails.push({
            index: index + 12 + 1,
            taka_no: "",
            meter: "",
          });
        }
      });

      purchaseChallanInfo = {
        challanNo: purchaseChallanInfo?.challan_no,
        supplierName: purchaseChallanInfo?.supplier?.supplier_name,
        supplierGST: purchaseChallanInfo?.supplier.user.gst_no || "--",
        supplierContact: purchaseChallanInfo?.supplier.user.mobile,
        supplierCompany: purchaseChallanInfo?.supplier?.supplier_company,
        supplierAddress: purchaseChallanInfo?.supplier.user.address,
        companyName: purchaseChallanInfo.company.company_name,
        companyGST: purchaseChallanInfo.company.gst_no,
        qualityName: getDisplayQualityName(purchaseChallanInfo.inhouse_quality),
        qualityGroup: purchaseChallanInfo.inhouse_quality.quality_group,
        qualityKG: purchaseChallanInfo.inhouse_quality.quality_weight,
        total_meter: purchaseChallanInfo.total_meter,
        total_taka: purchaseChallanInfo.total_taka,
        brokerName: purchaseChallanInfo?.broker?.user_name,
        challanDate: moment(purchaseChallanInfo.createdAt).format("DD-MM-YYYY"),
        challanDetails: purchasChallanDetails,
        purchaseChallanTakaArray: purchaseChallanTakaArray,
        totalTaKa: parseFloat(total_taka).toFixed(2),
        totalMeter: parseFloat(total_meter).toFixed(2),
        brokerName: `${purchaseChallanInfo?.broker?.first_name} ${purchaseChallanInfo?.broker?.last_name}`,
        purchase_challan_total_meter_1: parseFloat(
          purchase_challan_total_meter_1
        ).toFixed(2),
        purchase_challan_total_taka_1: parseFloat(
          purchase_challan_total_taka_1
        ).toFixed(2),
        purchase_challan_total_taka_2: parseFloat(
          purchase_challan_total_taka_2
        ).toFixed(2),
        purchase_challan_total_meter_2: parseFloat(
          purchase_challan_total_meter_2
        ).toFixed(2),
      };

      const purchaseChallanPDFBlob = await generatePDF(
        model,
        purchaseChallanInfo
      );
      const purchaseChallanBillBody = await renderHTML("commonEmailInfo", {
        challan_no: purchaseChallanInfo.challanNo,
        toUserName: purchaseChallanInfo.supplierName,
        toUserAddress: purchaseChallanInfo.supplierGST,
        toUserGstNo: purchaseChallanInfo.supplierAddress,
        company: purchaseChallanInfo.supplierCompany,
        contactNo: purchaseChallanInfo?.supplierContact,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });
      const purchase_challan_title = `Purchase challan - ${purchaseChallanInfo?.challanNo}`;
      let purchase_challan_file_name = `${
        purchaseChallanInfo?.challanNo
      }_purchase_challan__${moment(new Date()).format("DD-MM-YYYY")}`;
      let email_send_response = await sendEmail({
        pdfBuffer: purchaseChallanPDFBlob,
        to: email,
        subject: purchase_challan_title,
        message: ``,
        html: purchaseChallanBillBody,
        file_name: purchase_challan_file_name,
      });
      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: email_send_response?.status,
        response: email_send_response?.message,
      });
      break;
    case "bill-size-beam":
      // Purchase === Size beam received
      let billSizeBeamDetail = await models.receive_size_beam_bill.findOne({
        where: {
          id: bill_id,
        },
        include: [
          {
            model: models.supplier,
            include: {
              model: models.users,
              required: true,
            },
          },
          {
            model: models.inhouse_quality,
            required: true,
          },
          {
            model: models.receive_size_beam,
            include: {
              model: models.recieve_size_beam_details,
            },
          },
        ],
      });

      if (!billSizeBeamDetail) {
        throw new ApiError(404, "Size beam bill not found");
      }

      billSizeBeamDetail = billSizeBeamDetail.toJSON();

      const netAmountInWord = numberToWords.toWords(
        billSizeBeamDetail.net_amount
      );

      const sizeBeamPDFBlob = await generatePDF(model, {
        billSizeBeamDetail: {
          ...billSizeBeamDetail,
          netAmountInWord,
          dueDate: moment(billSizeBeamDetail.due_date).format("DD-MM-YYYY"),
          billDate: moment(billSizeBeamDetail.bill_date).format("DD-MM-YYYY"),
        },
      });

      const receive_size_beam_title = `Received size beam bill - ${billSizeBeamDetail?.invoice_number}`;
      const receive_size_beam_file_name = `${
        billSizeBeamDetail?.invoice_number
      }_receive_size_beam_bill__${moment(new Date()).format("DD-MM-YYYY")}`;
      const sizeBeamBillBody = await renderHTML("commonEmailInfo", {
        challan_no: billSizeBeamDetail?.invoice_number,
        toUserName: billSizeBeamDetail.supplier.supplier_name,
        toUserAddress: billSizeBeamDetail.supplier.user.address,
        toUserGstNo: billSizeBeamDetail.supplier.user.gst_no,
        company: billSizeBeamDetail?.supplier?.supplier_company,
        contactNo: billSizeBeamDetail?.supplier?.user?.mobile,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });
      let size_beam_bill_email_response = await sendEmail({
        pdfBuffer: sizeBeamPDFBlob,
        to: email,
        subject: receive_size_beam_title,
        message: "Please find the attached job bill.",
        html: sizeBeamBillBody,
        file_name: receive_size_beam_file_name,
      });

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: size_beam_bill_email_response?.status,
        response: size_beam_bill_email_response?.message,
      });

      break;
    case "yarn-sale-challan":
      // Challan ---- Yarn sale challan
      let yarnSaleChallanDetail = await models.yarn_sales.findOne({
        where: {
          id: bill_id,
        },
        include: [
          {
            model: models.supplier,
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
            model: models.yarn_sale_bills,
          },
          {
            model: models.job_yarn_sale_return,
            required: false,
            include: {
              model: models.credit_notes,
              required: false,
            },
          },
          {
            model: models.companies,
          },
        ],
      });

      yarnSaleChallanDetail = yarnSaleChallanDetail.toJSON();

      const yarnSaleChallanPDFBlob = await generatePDF(model, {
        yarnSaleChallanDetail: {
          ...yarnSaleChallanDetail,
          dueDate: moment(yarnSaleChallanDetail.due_date).format("DD-MM-YYYY"),
          billDate: moment(yarnSaleChallanDetail.createdAt).format(
            "DD-MM-YYYY"
          ),
        },
      });

      const yarn_sale_challan_title = `Yarn sale challan - ${yarnSaleChallanDetail.challan_no}`;
      const yarn_sale_challan_file_name = `${
        yarnSaleChallanDetail.challan_no
      }_yarn_sale_challan__${moment(new Date()).format("DD-MM-YYYY")}`;
      const yarnSaleChallanBillBody = await renderHTML("commonEmailInfo", {
        challan_no: yarnSaleChallanDetail.challan_no,
        toUserName: yarnSaleChallanDetail.supplier.supplier_name,
        toUserAddress: yarnSaleChallanDetail.supplier.user.address,
        toUserGstNo: yarnSaleChallanDetail.supplier.user.gst_no,
        company: yarnSaleChallanDetail?.supplier?.supplier_company,
        contactNo: yarnSaleChallanDetail?.supplier?.user?.mobile,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });
      const yarn_sale_challan_email_response = await sendEmail({
        pdfBuffer: yarnSaleChallanPDFBlob,
        to: email,
        subject: yarn_sale_challan_title,
        message: "Please find the attached job bill.",
        html: yarnSaleChallanBillBody,
        file_name: yarn_sale_challan_file_name,
      });

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: yarn_sale_challan_email_response?.status,
        response: yarn_sale_challan_email_response?.message,
      });

      break;
    case "yarn-sales-bill":
      // Sale ==== Yarn sale bill
      let yarnSaleBillDetail = await models.yarn_sales.findOne({
        include: [
          {
            model: models.supplier,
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
            model: models.yarn_sale_bills,
            where: {
              id: bill_id,
            },
            required: bill_id ? true : false,
          },
          {
            model: models.job_yarn_sale_return,
            required: false,
            include: {
              model: models.credit_notes,
              required: false,
            },
          },
          {
            model: models.companies,
          },
        ],
      });

      if (!yarnSaleBillDetail) {
        throw new ApiError(404, "Size beam bill not found");
      }

      yarnSaleBillDetail = yarnSaleBillDetail.toJSON();

      let yarnSaleBill = yarnSaleBillDetail.yarn_sale_bill;

      const yarnSaleNetAmountInWord = numberToWords.toWords(
        yarnSaleBill.net_amount
      );

      const yarnSalePDFBlob = await generatePDF(model, {
        yarnSaleDetail: {
          ...yarnSaleBillDetail,
          yarnSaleNetAmountInWord,
          currentDate: moment().format("DD-MM-YYYY"),
          dueDate: moment(yarnSaleBill.due_date).format("DD-MM-YYYY"),
          billDate: moment(yarnSaleBill.bill_date).format("DD-MM-YYYY"),
        },
      });

      const yarnSaleBillBody = await renderHTML("commonEmailInfo", {
        challan_no: yarnSaleBill.E_way_bill_no,
        toUserName: yarnSaleBillDetail.supplier.supplier_name,
        toUserAddress: yarnSaleBillDetail.supplier.user.address,
        toUserGstNo: yarnSaleBillDetail.supplier.user.gst_no,
        company: yarnSaleBillDetail?.supplier?.supplier_company,
        contactNo: yarnSaleBillDetail?.supplier?.user?.mobile,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });
      let yarn_sale_bill_title = `Yarn sale bill - ${yarnSaleBill.E_way_bill_no}`;
      let yarn_sale_bill_file_name = `${
        yarnSaleBill.invoice_no
      }_yarn_sale_bill__${moment(new Date()).format("DD-MM-YYYY")}`;
      let yarn_sale_bill_email_response = await sendEmail({
        pdfBuffer: yarnSalePDFBlob,
        to: email,
        subject: yarn_sale_bill_title,
        message: "Please find the attached job bill.",
        html: yarnSaleBillBody,
        file_name: yarn_sale_bill_file_name,
      });
      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: yarn_sale_bill_email_response?.status,
        response: yarn_sale_bill_email_response?.message,
      });
      break;
    case "job-challan":
      // Job ======= Job challan
      let jobChallanInfo = await models.job_taka_challan.findOne({
        where: {
          id: bill_id,
        },
        include: [
          {
            model: models.job_challan_detail,
          },
          {
            model: models.companies,
          },
          {
            model: models.gray_orders,
          },
          {
            model: models.supplier,
            required: true,
            include: {
              model: models.users,
            },
          },
          {
            model: models.users,
            as: "broker",
          },
          {
            model: models.inhouse_quality,
          },
        ],
        distinct: true,
      });
      jobChallanInfo = jobChallanInfo.toJSON();
      let job_challan_total_taka = 0;
      let job_challan_total_meter = 0;

      let jobChallanDetails = [];
      const jobChallanTakaArray = Array(12).fill(0);
      let job_challan_total_taka_1 = 0;
      let job_challan_total_meter_1 = 0;
      let job_challan_total_taka_2 = 0;
      let job_challan_total_meter_2 = 0;

      jobChallanTakaArray.map((element, index) => {
        try {
          jobChallanDetails.push({
            index: index + 1,
            taka_no:
              jobChallanInfo?.job_challan_details?.[index]?.taka_no || "",
            meter: jobChallanInfo?.job_challan_details?.[index]?.meter || "",
          });
          if (jobChallanInfo?.job_challan_details?.[index]?.taka_no) {
            job_challan_total_taka_1 += 1;
            job_challan_total_meter_1 +=
              +jobChallanInfo?.job_challan_details?.[index]?.meter;
          }
        } catch (error) {
          jobChallanDetails.push({
            index: index + 1,
            taka_no: "",
            meter: "",
          });
        }
      });

      jobChallanTakaArray.map((element, index) => {
        try {
          jobChallanDetails.push({
            index: index + 12 + 1,
            taka_no:
              jobChallanInfo?.job_challan_details?.[index + 12]?.taka_no || "",
            meter:
              jobChallanInfo?.job_challan_details?.[index + 12]?.meter || "",
          });

          if (jobChallanInfo?.job_challan_details?.[index + 12]?.taka_no) {
            job_challan_total_taka_2 += 1;
            job_challan_total_meter_2 +=
              +jobChallanInfo?.job_challan_details?.[index + 12]?.meter;
          }
        } catch (error) {
          jobChallanDetails.push({
            index: index + 12 + 1,
            taka_no: "",
            meter: "",
          });
        }
      });

      jobChallanInfo?.job_challan_details?.map((element) => {
        job_challan_total_taka += 1;
        job_challan_total_meter += +element?.meter;
      });

      jobChallanInfo = {
        challanNo: jobChallanInfo?.challan_no,
        supplierName: jobChallanInfo?.supplier?.supplier_name,
        supplierGST: jobChallanInfo?.supplier.user.gst_no || "--",
        supplierContact: jobChallanInfo?.supplier.user.mobile,
        supplierCompany: jobChallanInfo?.supplier?.supplier_company,
        supplierAddress: jobChallanInfo?.supplier.user.address,
        companyName: jobChallanInfo.company.company_name,
        companyGST: jobChallanInfo.company.gst_no,
        qualityName: getDisplayQualityName(jobChallanInfo.inhouse_quality),
        qualityGroup: jobChallanInfo.inhouse_quality.quality_group,
        qualityKG: jobChallanInfo.inhouse_quality.quality_weight,
        total_meter: jobChallanInfo.total_meter,
        total_taka: jobChallanInfo.total_taka,
        brokerName: jobChallanInfo?.broker?.user_name,
        challanDate: moment(jobChallanInfo.createdAt).format("DD-MM-YYYY"),
        challanDetails: jobChallanDetails,
        totalTaKa: parseFloat(job_challan_total_taka).toFixed(2),
        totalMeter: parseFloat(job_challan_total_meter).toFixed(2),
        brokerName: `${jobChallanInfo?.broker?.first_name} ${jobChallanInfo?.broker?.last_name}`,
        jobChallanTakaArray: jobChallanTakaArray,
        job_challan_total_meter_1: parseFloat(
          job_challan_total_meter_1
        ).toFixed(2),
        job_challan_total_taka_1: parseFloat(job_challan_total_taka_1).toFixed(
          2
        ),
        job_challan_total_taka_2: parseFloat(job_challan_total_taka_2).toFixed(
          2
        ),
        job_challan_total_meter_2: parseFloat(
          job_challan_total_meter_2
        ).toFixed(2),
      };

      const jobChallanPDFBlob = await generatePDF(model, jobChallanInfo);
      const jobChallanBillBody = await renderHTML("commonEmailInfo", {
        challan_no: jobChallanInfo.challanNo,
        toUserName: jobChallanInfo.supplierName,
        toUserAddress: jobChallanInfo.supplierGST,
        toUserGstNo: jobChallanInfo.supplierAddress,
        company: jobChallanInfo.supplierCompany,
        contactNo: jobChallanInfo?.supplierContact,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });
      let job_challan_title = `Job Challan - ${jobChallanInfo?.challanNo}`;
      let job_challan_file_name = `${
        jobChallanInfo?.challanNo
      }_job_challan__${moment(new Date()).format("DD-MM-YYYY")}`;
      let job_chllan_email_send_response = await sendEmail({
        pdfBuffer: jobChallanPDFBlob,
        to: email,
        subject: job_challan_title,
        message: ``,
        html: jobChallanBillBody,
        file_name: job_challan_file_name,
      });
      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: job_chllan_email_send_response?.status,
        response: job_chllan_email_send_response?.message,
      });
      break;
    case "beam-sale-challan":
      // Challlan ---- Beam sale challan
      let beamSaleChallanDetail = await models.beam_sale.findOne({
        where: {
          id: bill_id,
        },
        include: [
          {
            model: models.beam_sale_detail,
            include: {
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
            include: [{ model: models.vehicles }],
          },
          {
            model: models.inhouse_quality,
            required: true,
          },
          {
            model: models.companies,
            required: false,
          },
          {
            model: models.beam_sale_bill,
            required: false,
          },
        ],
      });

      beamSaleChallanDetail = beamSaleChallanDetail.toJSON();

      let beam_details = [];
      let beam_sale_challan_total_weight = 0;
      let beam_sale_challan_total_meter = 0;

      beamSaleChallanDetail.beam_sale_details.map((item, index) => {
        const obj =
          item?.loaded_beam?.non_pasarela_beam_detail ||
          item?.loaded_beam?.recieve_size_beam_detail ||
          item?.loaded_beam?.job_beam_receive_detail;

        beam_details.push({
          index: index + 1,
          beam_no: obj.beam_no,
          tar: obj?.ends_or_tars || obj.tars || 0,
          pano: obj?.pano,
          taka: obj?.taka,
          meter: obj?.meters || obj.meter || 0,
          weight: obj?.net_weight || 0,
        });

        beam_sale_challan_total_weight += +obj?.net_weight || 0;
        beam_sale_challan_total_meter += +obj?.meters || +obj.meter || 0;
      });

      beamSaleChallanDetail = {
        challanNo: beamSaleChallanDetail.challan_no,
        supplierName: beamSaleChallanDetail?.supplier?.supplier_name,
        supplierGST: beamSaleChallanDetail?.supplier.user.gst_no || "--",
        supplierContact: beamSaleChallanDetail?.supplier.user.mobile,
        supplierCompany: beamSaleChallanDetail?.supplier?.supplier_company,
        supplierAddress: beamSaleChallanDetail?.supplier.user.address,
        companyName: beamSaleChallanDetail.company.company_name,
        companyGST: beamSaleChallanDetail.company.gst_no,
        ...beamSaleChallanDetail,
        description_of_goods: beamSaleChallanDetail.beam_sale_warp_deniers.map(
          (element) => getDisaplyWrapDennierName(element)
        ),
        beam_details: beam_details,
        beam_sale_challan_total_weight: beam_sale_challan_total_weight,
        beam_sale_challan_total_meter: parseFloat(
          beam_sale_challan_total_meter
        ).toFixed(2),
      };

      let beam_sale_challan_title = `Beam sale challan - ${beamSaleChallanDetail?.challanNo}`;
      let beam_sale_challan_file_name = `${
        beamSaleChallanDetail?.challanNo
      }_beam_sale_challan__${moment(new Date()).format("DD-MM-YYYY")}`;

      let beamSaleChallanPDFBlob = await generatePDF(model, {
        yarnSaleChallanDetail: {
          ...beamSaleChallanDetail,
          billDate: moment(beamSaleChallanDetail.createdAt).format(
            "DD-MM-YYYY"
          ),
        },
      });
      let beamSaleChallanBillBody = await renderHTML("commonEmailInfo", {
        challan_no: beamSaleChallanDetail.challanNo,
        toUserName: beamSaleChallanDetail.supplierName,
        toUserAddress: beamSaleChallanDetail.supplierAddress,
        toUserGstNo: beamSaleChallanDetail.supplierGST,
        company: beamSaleChallanDetail?.supplier?.supplier_company,
        contactNo: beamSaleChallanDetail?.supplier?.user?.mobile,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });

      let beam_sale_challan_email_response = await sendEmail({
        pdfBuffer: beamSaleChallanPDFBlob,
        to: email,
        subject: beam_sale_challan_title,
        message: "",
        html: beamSaleChallanBillBody,
        file_name: beam_sale_challan_file_name,
      });

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: beam_sale_challan_email_response?.status,
        response: beam_sale_challan_email_response?.message,
      });

      break;
    case "beam-sale-bill":
      let beamSaleBillDetail = await models.beam_sale.findOne({
        include: [
          {
            model: models.beam_sale_detail,
            include: {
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
            include: [{ model: models.vehicles }],
          },
          {
            model: models.inhouse_quality,
            required: true,
          },
          {
            model: models.companies,
            required: false,
          },
          {
            model: models.beam_sale_bill,
            required: true,
            where: {
              id: bill_id,
            },
          },
        ],
      });

      beamSaleBillDetail = beamSaleBillDetail.toJSON();

      let beam_sale_bill_details = [];
      let beam_sale_bill_total_beam = 0;
      let beam_sale_bill_total_meter = 0;
      let beam_sale_bill_total_weight = 0;

      beamSaleBillDetail.beam_sale_details.map((item, index) => {
        const obj =
          item?.loaded_beam?.non_pasarela_beam_detail ||
          item?.loaded_beam?.recieve_size_beam_detail ||
          item?.loaded_beam?.job_beam_receive_detail;

        beam_sale_bill_details.push({
          index: index + 1,
          beam_no: obj.beam_no,
          tar: obj?.ends_or_tars || obj.tars || 0,
          pano: obj?.pano,
          taka: obj?.taka,
          meter: obj?.meters || obj.meter || 0,
          weight: obj?.net_weight || 0,
        });

        beam_sale_bill_total_beam += 1;
        beam_sale_bill_total_meter += +obj?.meters || +obj.meter || 0;
        beam_sale_bill_total_weight += +obj?.net_weight || 0;
      });

      beamSaleBillDetail = {
        challanNo: beamSaleBillDetail.beam_sale_bill.E_way_bill_no,
        supplierName: beamSaleBillDetail?.supplier?.supplier_name,
        supplierGST: beamSaleBillDetail?.supplier.user.gst_no || "--",
        supplierContact: beamSaleBillDetail?.supplier.user.mobile,
        supplierCompany: beamSaleBillDetail?.supplier?.supplier_company,
        supplierAddress: beamSaleBillDetail?.supplier.user.address,
        companyName: beamSaleBillDetail.company.company_name,
        companyGST: beamSaleBillDetail.company.gst_no,
        ...beamSaleBillDetail,
        description_of_goods: beamSaleBillDetail.beam_sale_warp_deniers.map(
          (element) => getDisaplyWrapDennierName(element)
        ),
        beam_details: beam_sale_bill_details,
        beam_sale_bill_total_beam,
        beam_sale_bill_total_meter: parseFloat(
          beam_sale_bill_total_meter
        ).toFixed(2),
        beam_sale_bill_total_weight: parseFloat(
          beam_sale_bill_total_weight
        ).toFixed(2),

        dueDate: moment(beamSaleBillDetail.beam_sale_bill.due_date).format(
          "DD-MM-YYYY"
        ),
      };

      let beam_sale_bill_title = `Beam Sale Bill - ${beamSaleBillDetail.beam_sale_bill.E_way_bill_no}`;
      let beam_sale_bill_file_name = `${
        beamSaleBillDetail.beam_sale_bill.E_way_bill_no
      }_beam_sale_bill__${moment(new Date()).format("DD-MM-YYYY")}`;

      const beamSaleBillPDFBlob = await generatePDF(model, {
        yarnSaleDetail: {
          ...beamSaleBillDetail,
          bill_date: moment(beamSaleBillDetail.beam_sale_bill.bill_date).format(
            "DD-MM-YYYY"
          ),
        },
      });
      const beamSaleBillBody = await renderHTML("commonEmailInfo", {
        challan_no: beamSaleBillDetail.challanNo,
        toUserName: beamSaleBillDetail.supplierName,
        toUserAddress: beamSaleBillDetail.supplierAddress,
        toUserGstNo: beamSaleBillDetail.supplierGST,
        company: beamSaleBillDetail?.supplier?.supplier_company,
        contactNo: beamSaleBillDetail?.supplier?.user?.mobile,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });

      let beam_sale_bill_email_response = await sendEmail({
        pdfBuffer: beamSaleBillPDFBlob,
        to: email,
        subject: beam_sale_bill_title,
        message: "",
        html: beamSaleBillBody,
        file_name: beam_sale_bill_file_name,
      });

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: beam_sale_bill_email_response?.status,
        response: beam_sale_bill_email_response?.message,
      });

      break;
    case "job-gray-sale-bill":
      let jobGrayBillDetails = await models.job_gray_sale_bill.findOne({
        where: {
          id: bill_id,
        },
        include: [
          {
            model: models.users,
            as: "party",
            include: [
              {
                model: models.parties,
              },
            ],
          },
          {
            model: models.users,
            as: "broker",
          },
          {
            model: models.inhouse_quality,
          },
          {
            model: models.companies,
            required: false,
          },
        ],
      });

      let result = new Date(jobGrayBillDetails?.createdAt);
      result.setDate(result.getDate() + jobGrayBillDetails?.due_days);

      jobGrayBillDetails = jobGrayBillDetails.toJSON();

      jobGrayBillDetails = {
        challanNo: jobGrayBillDetails.invoice_no,
        supplierName: `${jobGrayBillDetails?.party?.first_name} ${jobGrayBillDetails?.party?.last_name}`,
        supplierGST:
          jobGrayBillDetails?.party.party?.company_gst_number || "--",
        supplierContact: jobGrayBillDetails?.party.mobile,
        supplierCompany: jobGrayBillDetails?.party?.party?.company_name,
        supplierAddress: jobGrayBillDetails?.party.address,
        companyName: jobGrayBillDetails.company.company_name,
        companyGST: jobGrayBillDetails.company.gst_no,
        ...jobGrayBillDetails,
        qualityName: getDisplayQualityName(jobGrayBillDetails.inhouse_quality),
      };

      let job_gray_bill_title = `Job gray bill - ${jobGrayBillDetails?.challanNo}`;
      let job_gray_bill_file_name = `${
        jobGrayBillDetails?.challanNo
      }-job_gray_sale_bill__${moment(new Date()).format("DD-MM-YYYY")}`;

      let jobGrayPDFBlob = await generatePDF(model, {
        yarnSaleDetail: {
          ...jobGrayBillDetails,
          bill_date: moment(jobGrayBillDetails.createdAt).format("DD-MM-YYYY"),
          dueDate: moment(result).format("DD-MM-YYYY"),
        },
      });

      let jobGrayBillBody = await renderHTML("commonEmailInfo", {
        challan_no: jobGrayBillDetails.challanNo,
        toUserName: jobGrayBillDetails.supplierName,
        toUserAddress: jobGrayBillDetails.supplierAddress,
        toUserGstNo: jobGrayBillDetails.supplierGST,
        company: jobGrayBillDetails?.supplierCompany,
        contactNo: jobGrayBillDetails?.supplierContact,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });

      let job_gray_bill_email_response = await sendEmail({
        pdfBuffer: jobGrayPDFBlob,
        to: email,
        subject: job_gray_bill_title,
        message: "",
        html: jobGrayBillBody,
        file_name: job_gray_bill_file_name,
      });

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: job_gray_bill_email_response?.status,
        response: job_gray_bill_email_response?.message,
      });

      break;
    case "job-rework-bill":
      let jobReworkChallanDetails = await models.job_rework_challan.findOne({
        include: [
          {
            model: models.supplier,
            required: true,
            include: [
              {
                model: models.users,
              },
            ],
          },
          {
            model: models.job_rework_challan_details,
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
          },
          {
            model: models.job_rework_bill,
            where: {
              id: bill_id,
            },
          },
          {
            model: models.companies,
          },
        ],
      });

      jobReworkChallanDetails = jobReworkChallanDetails.toJSON();

      jobReworkChallanDetails = {
        challanNo: jobReworkChallanDetails.job_rework_bill.invoice_no,
        supplierName: jobReworkChallanDetails?.supplier?.supplier_name,
        company: jobReworkChallanDetails?.supplier?.supplier_company,
        supplierGST: jobReworkChallanDetails?.supplier.user.gst_no,
        invoice_no: jobReworkChallanDetails.job_rework_bill.invoice_no,
        supplierAddress: jobReworkChallanDetails?.supplier.user.address,
        companyName: jobReworkChallanDetails.company.company_name,
        companyGST: jobReworkChallanDetails.company.gst_no,
        net_amount_in_words: numberToWords.toWords(
          jobReworkChallanDetails.job_rework_bill.net_amount
        ),
        billDate: moment(
          jobReworkChallanDetails.job_rework_bill.bill_date
        ).format("DD-MM-YYYY"),
        dueDate: moment(
          jobReworkChallanDetails.job_rework_bill.due_date
        ).format("DD-MM-YYYY"),
        qualityName: getDisplayQualityName(
          jobReworkChallanDetails.inhouse_quality
        ),
        ...jobReworkChallanDetails,
        ...jobReworkChallanDetails.job_rework_bill,
      };

      let job_rework_bill_title = `Job Rework Bill - ${jobReworkChallanDetails.challanNo}`;
      let job_rework_bill_file_name = `${
        jobReworkChallanDetails.challanNo
      }_job_rework_bill__${moment(new Date()).format("DD-MM-YYYY")}`;

      const jobReworkBillPDFBlob = await generatePDF(
        model,
        jobReworkChallanDetails
      );
      const jobReworkBillBody = await renderHTML("commonEmailInfo", {
        challan_no: jobReworkChallanDetails?.invoice_no,
        toUserName: jobReworkChallanDetails.supplierName,
        toUserAddress: jobReworkChallanDetails.supplierAddress,
        toUserGstNo: jobReworkChallanDetails.supplierGST,
        company: jobReworkChallanDetails?.supplier?.supplier_company,
        contactNo: jobReworkChallanDetails?.supplier?.user?.mobile,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });

      const job_rework_bill_email_response = await sendEmail({
        pdfBuffer: jobReworkBillPDFBlob,
        to: email,
        subject: job_rework_bill_title,
        message: "",
        html: jobReworkBillBody,
        file_name: job_rework_bill_file_name,
      });
      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: job_rework_bill_email_response?.status,
        response: job_rework_bill_email_response?.message,
      });

      break;
    case "job-rework-challan":
      let jobReworkDetails = await models.job_rework_challan.findOne({
        where: {
          id: bill_id,
        },
        include: [
          {
            model: models.supplier,
            required: true,
            include: [
              {
                model: models.users,
              },
            ],
          },
          {
            model: models.job_rework_challan_details,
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
          },
          {
            model: models.job_rework_bill,
            // where: {
            //     id: bill_id
            // }
          },
          {
            model: models.companies,
          },
        ],
      });

      jobReworkDetails = jobReworkDetails.toJSON();

      let jobReworkTakaDetails = [];
      const jobReworkChallanArray = Array(12).fill(0);
      let job_rework_total_taka_1 = 0;
      let job_rework_total_taka_2 = 0;
      let job_rework_total_meter_1 = 0;
      let job_rework_total_meter_2 = 0;

      jobReworkChallanArray.map((element, index) => {
        try {
          jobReworkTakaDetails.push({
            index: index + 1,
            taka_no:
              jobReworkDetails?.job_rework_challan_details?.[index]?.taka_no ||
              "",
            meter:
              jobReworkDetails?.job_rework_challan_details?.[index]?.meter ||
              "",
            received_meter:
              jobReworkDetails?.job_rework_challan_details?.[index]
                ?.received_meter || "",
          });
          if (jobReworkDetails?.job_rework_challan_details?.[index]?.taka_no) {
            job_rework_total_taka_1 += 1;
            job_rework_total_meter_1 +=
              +jobReworkDetails?.job_rework_challan_details?.[index]?.meter;
          }
        } catch (error) {
          jobReworkTakaDetails.push({
            index: index + 1,
            taka_no: "",
            meter: "",
            received_meter: "",
          });
        }
      });

      jobReworkChallanArray.map((element, index) => {
        try {
          jobReworkTakaDetails.push({
            index: index + 12 + 1,
            taka_no:
              jobReworkDetails?.job_rework_challan_details?.[index + 12]
                ?.taka_no || "",
            meter:
              jobReworkDetails?.job_rework_challan_details?.[index + 12]
                ?.meter || "",
            received_meter:
              jobReworkDetails?.job_rework_challan_details?.[index + 12]
                ?.received_meter || "",
          });
          if (
            jobReworkDetails?.job_rework_challan_details?.[index + 12]?.taka_no
          ) {
            job_rework_total_taka_1 += 1;
            job_rework_total_meter_1 +=
              +jobReworkDetails?.job_rework_challan_details?.[index + 12]
                ?.meter;
          }
        } catch (error) {
          jobReworkTakaDetails.push({
            index: index + 13,
            taka_no: "",
            meter: "",
            received_meter: "",
          });
        }
      });

      jobReworkDetails = {
        challanNo: jobReworkDetails.challan_no,
        supplierName: jobReworkDetails?.supplier?.supplier_name,
        supplierCompany: jobReworkDetails.supplier.supplier_company,
        company: jobReworkDetails?.supplier?.supplier_company,
        supplierGST: jobReworkDetails?.supplier.user.gst_no,
        invoice_no: jobReworkDetails.challan_no,
        supplierAddress: jobReworkDetails?.supplier.user.address,
        companyName: jobReworkDetails.company.company_name,
        companyGST: jobReworkDetails.company.gst_no,
        qualityName: getDisplayQualityName(jobReworkDetails.inhouse_quality),
        ...jobReworkDetails,
        job_rework_total_taka_1: parseFloat(job_rework_total_taka_1).toFixed(2),
        job_rework_total_taka_2: parseFloat(job_rework_total_taka_2).toFixed(2),
        job_rework_total_meter_1: parseFloat(job_rework_total_meter_1).toFixed(
          2
        ),
        job_rework_total_meter_2: parseFloat(job_rework_total_meter_2).toFixed(
          2
        ),
        jobReworkChallanArray: jobReworkChallanArray,
        challanDetails: jobReworkTakaDetails,
        totalTaKa: parseFloat(jobReworkDetails.total_taka).toFixed(2),
        totalMeter: parseFloat(jobReworkDetails.total_meter).toFixed(2),
        challanDate: moment(jobReworkDetails.createdAt).format("DD-MM-YYYY "),
      };

      let job_rework_challan_title = `Job Rework Challan - ${jobReworkDetails.challanNo}`;
      let job_rework_file_name = `${
        jobReworkDetails.challanNo
      }_job_rework_challan__${moment(new Date()).format("DD-MM-YYYY")}`;

      const jobReworkPDFBlob = await generatePDF(model, jobReworkDetails);
      const jobReworkChallanBillBody = await renderHTML("commonEmailInfo", {
        challan_no: jobReworkDetails.challanNo,
        toUserName: jobReworkDetails.supplierName,
        toUserAddress: jobReworkDetails.supplierGST,
        toUserGstNo: jobReworkDetails.supplierAddress,
        company: jobReworkDetails.supplierCompany,
        contactNo: jobReworkDetails?.supplierContact,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });

      const job_rework_challan_email_response = await sendEmail({
        pdfBuffer: jobReworkPDFBlob,
        to: email,
        subject: job_rework_challan_title,
        html: jobReworkChallanBillBody,
        file_name: job_rework_file_name,
      });

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: job_rework_challan_email_response?.status,
        response: job_rework_challan_email_response?.message,
      });

      break;
    case "sale-bill":
      let saleBillDetails = await models.sale_challans.findOne({
        include: [
          {
            model: models.sale_challan_types,
            required: true,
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
            required: true,
          },
          {
            model: models.sale_bills,
            where: {
              id: bill_id,
            },
            required: true,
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
          {
            model: models.companies,
          },
        ],
      });
      saleBillDetails = saleBillDetails.toJSON();

      saleBillDetails = {
        challanNo: saleBillDetails.sale_bill.e_way_bill_no,
        supplierName: `${saleBillDetails?.party?.first_name} ${saleBillDetails?.party?.last_name}`,
        supplierGST: saleBillDetails?.party.party?.company_gst_number || "--",
        supplierContact: saleBillDetails?.party.mobile,
        supplierCompany: saleBillDetails?.party?.party?.company_name,
        supplierAddress: saleBillDetails?.party.address,
        companyName: saleBillDetails.company.company_name,
        companyGST: saleBillDetails.company.gst_no,
        ...saleBillDetails,
        qualityName: getDisplayQualityName(saleBillDetails.inhouse_quality),
      };

      let result1 = new Date(saleBillDetails?.sale_bill.createdAt);
      result1.setDate(result1.getDate() + saleBillDetails?.sale_bill.due_days);

      let sale_bill_title = `Sale Bill - ${saleBillDetails.sale_bill.e_way_bill_no}`;
      let sale_bill_file_name = `${
        saleBillDetails.sale_bill.e_way_bill_no
      }_sale_bill__${moment(new Date()).format("DD-MM-YYYY")}`;

      let saleBillPDFBlob = await generatePDF(model, {
        yarnSaleDetail: {
          ...saleBillDetails,
          billDate: moment(saleBillDetails.sale_bill.createdAt).format(
            "DD-MM-YYYY"
          ),
          dueDate: moment(result1).format("DD-MM-YYYY"),
        },
      });

      let saleBillBody = await renderHTML("commonEmailInfo", {
        challan_no: saleBillDetails.challanNo,
        toUserName: saleBillDetails.supplierName,
        toUserAddress: saleBillDetails.supplierAddress,
        toUserGstNo: saleBillDetails.supplierGST,
        company: saleBillDetails?.supplierCompany,
        contactNo: saleBillDetails?.supplierContact,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });

      let sale_bill_email_response = await sendEmail({
        pdfBuffer: saleBillPDFBlob,
        to: email,
        subject: sale_bill_title,
        message: "",
        html: saleBillBody,
        file_name: sale_bill_file_name,
      });

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: sale_bill_email_response.status,
        response: sale_bill_email_response.message,
      });

      break;
    case "debit-note":
      let debitNoteDetails = await models.debit_notes.findOne({
        where: {
          id: bill_id,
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
                model: models.users,
              },
            ],
          },
          {
            model: models.supplier,
            include: [
              {
                model: models.users,
              },
            ],
          },
          {
            model: models.debit_note_details,
          },
          {
            model: models.yarn_receive_challans,
          },
          {
            model: models.purchase_taka_challan,
          },
          {
            model: models.companies,
          },
        ],
      });

      debitNoteDetails = debitNoteDetails.toJSON();
      debitNoteDetails = {
        ...debitNoteDetails,
      };

      let debitNoteBillNumber = undefined;
      if (
        ["purchase_return", "yarn_return", "recive_size_beam_return"]?.includes(
          debitNoteDetails.debit_note_type
        )
      ) {
        debitNoteBillNumber = debitNoteDetails.invoice_no;
      } else {
        debitNoteBillNumber = debitNoteDetails.debit_note_details
          .map((element) => {
            element?.bill_no || element?.invoice_no || "N/A";
          })
          .join(", ");
      }

      // Set Supplier related informaion
      if (debitNoteDetails?.supplier !== null) {
        debitNoteDetails.companyName =
          debitNoteDetails.supplier.supplier_company;
        (debitNoteDetails.toUserName = debitNoteDetails.supplier.supplier_name),
          (debitNoteDetails.toUserAddress =
            debitNoteDetails.supplier.user.address),
          (debitNoteDetails.toUserGstNo =
            debitNoteDetails.supplier.user.gst_no),
          (debitNoteDetails.contactNo = debitNoteDetails.supplier.user.mobile),
          (debitNoteDetails.toUserEmail = debitNoteDetails.supplier.user.email),
          (debitNoteDetails.toPancard =
            debitNoteDetails.supplier.user.pancard_no);
      }

      // Set Party related information
      if (debitNoteDetails.party != null) {
        debitNoteDetails.companyName = debitNoteDetails.party.company_name;
        debitNoteDetails.toUserName = `${debitNoteDetails.party.user.first_name} ${debitNoteDetails.party.user.last_name}`;
        debitNoteDetails.toUserAddress =
          debitNoteDetails.party.delivery_address;
        debitNoteDetails.toUserGstNo =
          debitNoteDetails.party.company_gst_number;
        debitNoteDetails.contactNo = debitNoteDetails.party.user.mobile;
        debitNoteDetails.toUserEmail = debitNoteDetails.party.user.email;
        debitNoteDetails.toPancard = debitNoteDetails.party.user.pancard_no;
      }

      // Set debit note information ===============================================

      // 1. Particular information
      let particular_info = undefined;
      if ("purchase_return" == debitNoteDetails.debit_note_type) {
        particular_info = "Purchase Return";
      } else if ("yarn_return" == debitNoteDetails.debit_note_type) {
        particular_info = "Yarn Return";
      } else if (
        "recive_size_beam_return" == debitNoteDetails.debit_note_type
      ) {
        particular_info = "Size Beam Return";
      } else {
        particular_info =
          debitNoteDetails.particular_name ||
          debitNoteDetails.debit_note_details[0]?.particular_name ||
          "--";
      }

      // 2. Quantity information
      let quantity_info = undefined;

      if (debitNoteDetails.debit_note_type == "other") {
        quantity_info = debitNoteDetails.hsn_no;
      } else {
        quantity_info =
          debitNoteDetails.total_meter || debitNoteDetails.quantity || "-";
      }

      // 3. Amount information
      let debitNoteAmount = 0;
      debitNoteAmount = debitNoteDetails.debit_note_details.map(
        (element) => +element.amount || 0
      );

      if (
        ["purchase_return", "yarn_return", "recive_size_beam_return"]?.includes(
          debitNoteDetails.debit_note_type
        )
      ) {
        debitNoteAmount = debitNoteDetails.amount;
      }

      let net_amount_in_words = numberToWords.toWords(
        debitNoteDetails.net_amount
      );

      // Set party related information
      const debit_note_title = `Debit Note - ${debitNoteDetails.debit_note_number}`;
      const debit_note_file_name = `${
        debitNoteDetails.debit_note_number
      }_debit_note__${moment(new Date()).format("DD-MM-YYYY")}`;
      const debitNotePDFBlob = await generatePDF(model, {
        debitNoteDetails: {
          ...debitNoteDetails,
          debitNoteDate: moment(debitNoteDetails.createdAt).format(
            "DD-MM-YYYY"
          ),
          debitNoteBillNumber: debitNoteBillNumber,
          particular_info: particular_info,
          quantity_info: quantity_info,
          debitNoteAmount: parseFloat(debitNoteAmount).toFixed(2),
          net_amount_in_words: net_amount_in_words,
        },
      });

      const debitNoteBillBody = await renderHTML(`commonNoteInof`, {
        type: "DEBIT NOTE",
        challan_no: debitNoteDetails.debit_note_number,
        toUserName: debitNoteDetails.toUserName,
        toUserAddress: debitNoteDetails.toUserAddress,
        toUserGstNo: debitNoteDetails.toUserGstNo,
        company: debitNoteDetails?.companyName,
        contactNo: debitNoteDetails?.contactNo,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });

      const debit_note_send_email_response = await sendEmail({
        pdfBuffer: debitNotePDFBlob,
        to: email,
        subject: debit_note_title,
        html: debitNoteBillBody,
        file_name: debit_note_file_name,
      });

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: debit_note_send_email_response?.status,
        response: debit_note_send_email_response?.message,
      });

      break;
    case "credit-note":
      let creditNoteDetails = await models.credit_notes.findOne({
        where: {
          id: bill_id,
          company_id: company_id,
        },
        include: [
          {
            model: models.users,
          },
          {
            model: models.sale_challan_return,
            include: [
              {
                model: models.sale_challans,
                required: true,
                include: [
                  {
                    model: models.sale_challan_details,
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
                ],
              },
            ],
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
              },
              {
                model: models.users,
                as: "broker",
              },
            ],
          },
          {
            model: models.parties,
            include: [
              {
                model: models.users,
              },
            ],
          },
          {
            model: models.credit_note_details,
          },
          {
            model: models.yarn_sales,
            include: [
              {
                model: models.yarn_stock_company,
              },
            ],
          },
          {
            model: models.job_yarn_sale_return,
          },
          {
            model: models.beam_sale,
            include: [
              {
                model: models.beam_sale_detail,
              },
            ],
          },
          {
            model: models.companies,
          },
        ],
      });

      creditNoteDetails = creditNoteDetails.toJSON();
      creditNoteDetails = {
        ...creditNoteDetails,
      };

      // Credit note bill number
      let creditNoteBillNumber = undefined;
      if (
        ["beam_sale_return", "yarn_sale_return", "sale_return"]?.includes(
          creditNoteDetails.credit_note_type
        )
      ) {
        creditNoteBillNumber = creditNoteDetails.invoice_no;
      } else {
        creditNoteBillNumber = creditNoteBillNumber.credit_note_details
          .map((element) => {
            element?.bill_no || element?.invoice_no || "N/A";
          })
          .join(",  ");
      }

      // Set party related information
      if (creditNoteDetails.party !== null) {
        creditNoteDetails.companyName = creditNoteDetails.party.company_name;
        creditNoteDetails.toUserName = `${creditNoteDetails.party.user.first_name} ${creditNoteDetails.party.user.last_name}`;
        creditNoteDetails.toUserAddress =
          creditNoteDetails.party.delivery_address;
        creditNoteDetails.toUserGstNo =
          creditNoteDetails.party.company_gst_number;
        creditNoteDetails.contactNo = creditNoteDetails.party.user.mobile;
        creditNoteDetails.toUserEmail = creditNoteDetails.party.user.email;
        creditNoteDetails.toPancard = creditNoteDetails.party.user.pancard_no;
      }

      // Set Supplier related informaion
      if (creditNoteDetails?.supplier !== null) {
        creditNoteDetails.companyName =
          creditNoteDetails.supplier.supplier_company;
        (creditNoteDetails.toUserName =
          creditNoteDetails.supplier.supplier_name),
          (creditNoteDetails.toUserAddress =
            creditNoteDetails.supplier.user.address),
          (creditNoteDetails.toUserGstNo =
            creditNoteDetails.supplier.user.gst_no),
          (creditNoteDetails.contactNo =
            creditNoteDetails.supplier.user.mobile),
          (creditNoteDetails.toUserEmail =
            creditNoteDetails.supplier.user.email),
          (creditNoteDetails.toPancard =
            creditNoteDetails.supplier.user.pancard_no);
      }

      // Set credit note information
      let credit_note_particular_info = undefined;

      if (creditNoteDetails?.particular_name) {
        credit_note_particular_info = creditNoteDetails.particular_name;
      } else {
        credit_note_particular_info =
          creditNoteDetails.credit_note_details[0].particular_name;
      }

      let credit_note_quantity_info = undefined;
      if (creditNoteDetails.credit_note_type == "other") {
        credit_note_quantity_info = creditNoteDetails.hsn_no;
      } else {
        credit_note_quantity_info =
          creditNoteDetails.total_meter || creditNoteDetails.quantity || "-";
      }

      let creditNoteAmount = 0;
      if (creditNoteDetails.credit_note_details.length == 0) {
        creditNoteAmount = creditNoteBillNumber.amount;
      } else {
        creditNoteAmount = creditNoteDetails.credit_note_details.map(
          (element) => +element?.amount || 0
        );
      }

      let credit_note_amount_in_words = numberToWords.toWords(
        creditNoteDetails.net_amount
      );

      let credit_note_title = `Credit Note - ${creditNoteDetails.credit_note_number}`;
      let credit_note_file_name = `${
        creditNoteDetails.credit_note_number
      }__credit_note__${moment(new Date()).format("DD-MM-YYYY")}`;

      let creditNotePDFBlob = await generatePDF(model, {
        creditNoteDetails: {
          ...creditNoteDetails,
          creditNoteDate: moment(creditNoteDetails.createdAt).format(
            "DD-MM-YYYY"
          ),
          creditNoteBillNumber: creditNoteBillNumber,
          credit_note_particular_info: credit_note_particular_info,
          credit_note_quantity_info: credit_note_quantity_info,
          creditNoteAmount: creditNoteAmount,
          net_amount_in_words: credit_note_amount_in_words,
        },
      });

      let creditNoteBillBody = await renderHTML(`commonNoteInof`, {
        type: "CREDIT NOTE",
        challan_no: creditNoteDetails.credit_note_number,
        toUserName: creditNoteDetails.toUserName,
        toUserAddress: creditNoteDetails.toUserAddress,
        toUserGstNo: creditNoteDetails.toUserGstNo,
        company: creditNoteDetails?.companyName,
        contactNo: creditNoteDetails?.contactNo,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });

      let credit_note_send_email_response = await sendEmail({
        pdfBuffer: creditNotePDFBlob,
        to: email,
        subject: credit_note_title,
        html: creditNoteBillBody,
        file_name: credit_note_file_name,
      });

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: credit_note_send_email_response?.status,
        response: credit_note_send_email_response?.message,
      });

      break;
    case "yarn-bill":
      let yarnReceiveBillDetails = await models.yarn_bills.findOne({
        where: {
          id: bill_id,
        },
        include: [
          {
            model: models.yarn_orders,
          },
          {
            model: models.yarn_stock_company,
          },
          {
            model: models.yarn_bill_detail,
            required: true,
            include: [
              {
                model: models.yarn_receive_challans,
              },
            ],
          },
          {
            model: models.users,
            as: "supplier",
            include: [
              {
                model: models.supplier,
                required: true,
              },
            ],
          },
          {
            model: models.companies,
          },
        ],
      });
      yarnReceiveBillDetails = yarnReceiveBillDetails.toJSON();

      yarnReceiveBillDetails = {
        ...yarnReceiveBillDetails,
        billDate: moment(yarnReceiveBillDetails.bill_date).format("DD-MM-YYYY"),
        dueDate: moment(yarnReceiveBillDetails.due_date).format("DD-MM-YYYY"),
      };

      let challanNo = yarnReceiveBillDetails.yarn_bill_details
        .map((element) => element.yarn_receive_challan.challan_no)
        .join(", ");
      let yarnReceiveBillTotalQuantity = 0;
      let yarnReceiveBillTotalCartoon = 0;
      let yarnReceiveBillTotalAmount = 0;

      yarnReceiveBillDetails.yarn_bill_details.map((element) => {
        yarnReceiveBillTotalQuantity +=
          +element.yarn_receive_challan?.receive_quantity;
        yarnReceiveBillTotalCartoon +=
          +element?.yarn_receive_challan?.receive_cartoon_pallet;
        yarnReceiveBillTotalAmount += +element?.quantity_amount;
      });

      let discount_title = yarnReceiveBillDetails.is_discount
        ? "Discount(%)"
        : "Brokrage(%)";

      let yarn_receive_bill_title = `Yarn receive bill - ${yarnReceiveBillDetails.invoice_no}`;
      let yarn_receive_bil_file_name = `${
        yarnReceiveBillDetails.invoice_no
      }_yarn_receive_bill__${moment(new Date()).format("DD-MM-YYYY")}`;

      let yarnReceiveBillPDFBlob = await generatePDF(model, {
        ...yarnReceiveBillDetails,
        net_amount_in_words: numberToWords.toWords(
          yarnReceiveBillDetails.net_amount
        ),
        challanNo: challanNo,
        yarnReceiveBillTotalQuantity: parseFloat(
          yarnReceiveBillTotalQuantity
        ).toFixed(2),
        yarnReceiveBillTotalCartoon: parseFloat(
          yarnReceiveBillTotalCartoon
        ).toFixed(2),
        yarnReceiveBillTotalAmount: parseFloat(
          yarnReceiveBillTotalAmount
        ).toFixed(2),
        discount_title: discount_title,
      });

      let yarnReceiveBillBody = await renderHTML("commonEmailInfo", {
        challan_no: yarnReceiveBillDetails.invoice_no,
        toUserName: yarnReceiveBillDetails.supplier.supplier.supplier_name,
        toUserAddress: yarnReceiveBillDetails.supplier.address,
        toUserGstNo: yarnReceiveBillDetails.supplier.gst_no,
        company: yarnReceiveBillDetails?.supplier.supplier.supplier_company,
        contactNo: yarnReceiveBillDetails?.supplier.mobile,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });

      let yarn_receive_bill_email_response = await sendEmail({
        pdfBuffer: yarnReceiveBillPDFBlob,
        to: email,
        subject: yarn_receive_bill_title,
        message: "",
        html: yarnReceiveBillBody,
        file_name: yarn_receive_bil_file_name,
      });

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: yarn_receive_bill_email_response.status,
        response: yarn_receive_bill_email_response.message,
      });

      break;
    case "yarn-sent":
      let yarnSentDetails = await models.job_yarn_sent.findOne({
        where: {
          id: bill_id,
        },
        include: [
          {
            model: models.job_yarn_sent_details,
            include: [
              {
                model: models.yarn_stock_company,
              },
            ],
          },
          {
            model: models.inhouse_quality,
          },
          {
            model: models.supplier,
            required: true,
            include: [
              {
                model: models.users,
              },
            ],
          },
          {
            model: models.users,
            as: "vehicle",
            include: {
              model: models.vehicles,
            },
          },
          {
            model: models.companies,
          },
        ],
      });

      yarnSentDetails = yarnSentDetails.toJSON() ;

      let yarn_sent_details = [] ; 
      let yarn_sent_total_kg = 0 ;
      let yarn_sent_total_cartoon = 0  ; 

      yarnSentDetails.job_yarn_sent_details.map((element, index) => {
        yarn_sent_total_kg += +element?.kg ; 
        yarn_sent_total_cartoon += +element?.cartoon ; 
        yarn_sent_details.push({
          no: index + 1,
          company_name: element?.yarn_stock_company?.yarn_company_name,
          dennier: `${element?.yarn_stock_company?.yarn_denier}/${element?.yarn_stock_company?.yarn_count} (${element?.yarn_stock_company?.yarn_type}-${element?.yarn_stock_company?.yarn_Sub_type}-${element?.yarn_stock_company?.yarn_color})`,
          kg: element?.kg,
          cartoon: element?.cartoon,
          remark: ""
        })
      })

      yarnSentDetails = {
        ...yarnSentDetails, 
        challanDate: moment(yarnSentDetails.createdAt).format("DD-MM-YYYY"), 
        yarn_sent_details: yarn_sent_details, 
        yarn_sent_total_kg: parseFloat(yarn_sent_total_kg).toFixed(2) , 
        yarn_sent_total_cartoon: parseFloat(yarn_sent_total_cartoon).toFixed(2)
      } 

      let yarn_sent_title = `Yarn sent - ${yarnSentDetails.challan_no}` ; 
      let yarn_sent_file_name = `${yarnSentDetails.challan_no}_yarn_sent___${moment(new Date()).format("DD-MM-YYYY")}` ; 

      let yarnSentPDFBlob = await generatePDF(model, yarnSentDetails) ; 
      let yarnSentBillBody = await renderHTML("commonEmailInfo", {
        challan_no: yarnSentDetails.challan_no,
        toUserName: yarnSentDetails.supplier.supplier_name,
        toUserAddress: yarnSentDetails.supplier.user.address,
        toUserGstNo: yarnSentDetails.supplier.user.gst_no,
        company: yarnSentDetails?.supplier.supplier_company,
        contactNo: yarnSentDetails?.supplier.user.mobile,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      })

      let yarn_sent_email_response = await sendEmail({
        pdfBuffer: yarnSentPDFBlob,
        to: email,
        subject: yarn_sent_title,
        message: "",
        html: yarnSentBillBody,
        file_name: yarn_sent_file_name,
      }); 

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: yarn_sent_email_response.status,
        response: yarn_sent_email_response.message,
      });
      

      break;
    case "beam-sent":
      let beamSentDetails = await models.job_beam_sent.findOne({
        where: {
          id: bill_id,
        },
        include: [
          {
            model: models.inhouse_quality,
          },
          {
            model: models.job_beam_sent_detail,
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
          { model: models.job_beam_sent_warp_deniers },
          {
            model: models.supplier,
            include: [{ model: models.users }],
            required: true,
          },
          {
            attributes: ["id"],
            model: models.users,
            as: "vehicle",
            include: [
              {
                model: models.vehicles,
              },
            ],
          },
          {
            model: models.companies,
          },
        ],
      });

      beamSentDetails = beamSentDetails.toJSON();

      let beam_sent_details = [];
      let beam_sent_total_meter = 0;
      let beam_sent_total_weight = 0;

      const getTakaDetailsObject = (details) => {
        if (details) {
          let object =
            details.non_pasarela_beam_detail ||
            details.recieve_size_beam_detail ||
            details.job_beam_receive_detail;

          return object === null || object === undefined
            ? null
            : { ...object, meter: object?.meters || object?.meter };
        }
      };

      beamSentDetails.job_beam_sent_details.map((element, index) => {
        let object = getTakaDetailsObject(element?.loaded_beam);
        beam_sent_total_meter += +object?.meters || +object?.meter;
        beam_sent_total_weight += +object.net_weight || 0;

        beam_sent_details.push({
          index: index + 1,
          beamNo: object.beam_no,
          tars: object?.ends_or_tars || object?.tars,
          pano: object?.pano,
          meter: object?.meters || object?.meter,
          weight: object?.net_weight || 0,
        });
      });

      beamSentDetails = {
        ...beamSentDetails,
        qualityName: getDisplayQualityName(beamSentDetails.inhouse_quality),
        challanDate: moment(beamSentDetails.createdAt).format("DD-MM-YYYY"),
        beam_sent_details: beam_sent_details,
        beam_sent_total_meter: parseFloat(beam_sent_total_meter).toFixed(2),
        beam_sent_total_weight: parseFloat(beam_sent_total_weight).toFixed(2),
      };

      let beam_sent_title = `Beam Sent - ${beamSentDetails.challan_no}`;
      let beam_sent_file_name = `${
        beamSentDetails.challan_no
      }_beam_sent__${moment(new Date()).format("DD-MM-YYYY")}`;

      let beamSentPDFBlob = await generatePDF(model, beamSentDetails);
      let beamSentBillBody = await renderHTML("commonEmailInfo", {
        challan_no: beamSentDetails.challan_no,
        toUserName: beamSentDetails.supplier.supplier_name,
        toUserAddress: beamSentDetails.supplier.user.address,
        toUserGstNo: beamSentDetails.supplier.user.gst_no,
        company: beamSentDetails?.supplier.supplier_company,
        contactNo: beamSentDetails?.supplier.user.mobile,
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });

      let beam_send_email_response = await sendEmail({
        pdfBuffer: beamSentPDFBlob,
        to: email,
        subject: beam_sent_title,
        message: "",
        html: beamSentBillBody,
        file_name: beam_sent_file_name,
      });

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: beam_send_email_response.status,
        response: beam_send_email_response.message,
      });

      break;
    case "size-beam-receive-bill":

      let sizeBemReceiveBillPDFBody = await generatePDF(`pdf-list`, []) ; 
      let size_beam_receive_bill_list_email = await sendEmail({
        pdfBuffer: sizeBemReceiveBillPDFBody,
        to: email,
        subject: "",
        message: "",
        file_name: "yarn-receive-bill-list",
      }); 

       break ; 
    case "account-payment-pdf":
      let accountPaymentData = await models.bill_payment_detail.findAll({
        where:{
          createdAt: createDateRange(financialYearStartDate, financialYearEndDate), 
          company_id: company_id, 
          is_credited: false
        }, 
        include:[
          {
            model: models.bill_payments,
          }, 
          {
            model: models.company_bank_details
          }, 
          {
            model: models.supplier,
            include: [
              {
                model: models.users,
              },
            ],
          }
        ], 
        raw: true
      }); 

      let companyInformation =  await models.sequelize.query(`
          select * from companies c  WHERE id = ${company_id} ; 
      `, {
        type: models.sequelize.QueryTypes.SELECT,
        raw: true,
      })
      let accountPaymentDetails = [] ; 
      let accountant_payment_total_amount = 0 ; 

      accountPaymentData.map((eleement, index) => {
        accountPaymentDetails.push({
          index: index + 1,
          supplier_name: eleement["supplier.supplier_name"], 
          supplier_company: eleement["supplier.supplier_company"], 
          voucher_no: eleement.voucher_no, 
          voucher_date: moment(eleement.createdAt).format("DD-MM-YYYY"), 
          cheque_no : eleement.cheque_no,
          cheque_date: moment(eleement.cheque_date).format("DD-MM-YYYY"), 
          amount: eleement.total_amount, 
          bill_no: eleement["bill_payments.bill_no"], 
        })
        accountant_payment_total_amount += +eleement?.total_amount  ;
      } )

      console.log(accountPaymentData);
      

      let accountant_payment_title = `Accountant payment data - ${financialYearStartDate} to ${financialYearEndDate}` ; 
      let accountant_payment_file_name = `${financialYearStartDate}-${financialYearEndDate}__accountant_payments` ; 
      let accountPaymentPDFBody = await generatePDF(model, {
        accountPaymentData: accountPaymentData, 
        company: companyInformation[0]
      }, true) ; 
      let accountPaymentTemplateBody = await renderHTML("commonPDFInfo", {
        title: "Accountant Payment data",
        logo: `${process.env.BACKEND_URL}/assets/logo1.png`,
      });

      let account_payment_pdf_email_response = await sendEmail({
        pdfBuffer: accountPaymentPDFBody,
        to: email,
        subject: accountant_payment_title,
        message: "",
        html: accountPaymentTemplateBody,
        file_name: accountant_payment_file_name,
      });

      await models.email_logs.create({
        email: email,
        company_id: company_id,
        status: account_payment_pdf_email_response.status,
        response: account_payment_pdf_email_response.message,
      });
      
      break;
      default:
      throw new ApiError(400, "Invalid model");
  }

  res.status(200).json({
    status: 200,
    message: "Email sent successfully",
  });
});

module.exports = {
  createCompany,
  updateCompany,
  getCompany,
  deleteCompany,
  getCompanies,
  createCompanyPartner,
  getCompanyPartner,
  updateCompanyPartner,
  deleteCompanyPartner,
  createBankDetails,
  getCompanyBankDetail,
  updateBankDetails,
  deleteCompanyBankDetail,
  getCompanyBankDetailById,
  updateCompanyOpeningBalance,
  sendBillsInEmails,
};
