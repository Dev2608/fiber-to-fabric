const Joi = require("joi");
const catchAsync = require("../../utils/catchAsync");
const models = require("../../models");
const { ApiResponse } = require("../../utils/apiResponse");
const { user_role } = require("../../constants/user_role");
const pagination = require("../../utils/pagination");
const { Op, where } = require("sequelize");
const { yarnStockCompanyService, companyService, orderMasterService, reportService, accountService } = require("../../services");
const ApiError = require("../../utils/apiError");
const permissionController = require("./../permission.controller");
const { validateYarnReciveBillCalucation } = require("../../utils/schemaValidate");
const _ = require("lodash");
const { createDateRange } = require("../../utils/fromAndToParser");
const { calculateFinalNetAmount } = require("../../utils/billAmountCalculation");

const createYarnStockCompany = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-stock-company",
    opration: "create",
    user_id: req.user.id,
    company_id: req.query.company_id ?? 0,
  });

  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }
  const yarnCompanySchema = Joi.object({
    yarn_company_name: Joi.string().required(),
    yarn_type: Joi.string().required(),
    yarn_Sub_type: Joi.string().optional(),
    luster_type: Joi.string().required(),
    yarn_color: Joi.string().required(),
    yarn_count: Joi.number().required(),
    yarn_denier: Joi.number().required(),
    filament: Joi.number().required(),
    hsn_no: Joi.string().required(),
    avg_daily_stock: Joi.number().required(),
    stock_date: Joi.date().optional(),
    company_id: Joi.number().integer().min(1).required(),
  });

  const { value, error } = yarnCompanySchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }


 const exist = await models.yarn_company_name_list.findOne({
    where : {
      yarn_company_name : value.yarn_company_name.toLowerCase()
    }
  })

  if(!exist){
    const company_name = await models.yarn_company_name_list.create({
      yarn_company_name : value.yarn_company_name.toLowerCase(), 
    })
  }

 
  value.yarn_company_name = value.yarn_company_name.toLowerCase()
  const existYarnCompany = await yarnStockCompanyService.findOneYarnCompany({
    where: {
      yarn_company_name: value.yarn_company_name.toLowerCase(),
      yarn_type: value.yarn_type,
      luster_type: value.luster_type,
      yarn_count: value.yarn_count,
      yarn_denier: value.yarn_denier,
      filament: value.filament,
    },
  });

  if (existYarnCompany) {
    throw new ApiError(409, "yarn company is alredy exist with same name");
  }

  let company = await companyService.findOneCompany({
    where: {
      id: value.company_id,
    },
  });

  if (!company) {
    throw new ApiError(404, "company not found");
  }

  let yarnColor = null;

  if (value.yarn_color) {
    yarnColor = await yarnStockCompanyService.findOneYarnColor({
      where: {
        yarn_color: value.yarn_color,
      },
    });
    if (!yarnColor) {
      yarnColor = await yarnStockCompanyService.createYarnColor(
        { yarn_color: value.yarn_color },
        t
      );
    }
  }

  let yarnSubType = null;
  if (value.yarn_Sub_type) {
    yarnSubType = await yarnStockCompanyService.findOneYarnSubType({
      where: {
        yarn_sub_type_name: value.yarn_Sub_type,
      },
    });
    if (!yarnSubType) {
      yarnSubType = await yarnStockCompanyService.createYarnSubType(
        { yarn_sub_type_name: value.yarn_Sub_type },
        t
      );
    }
  }

  const yarnComany = await yarnStockCompanyService.createYarnCampany(
    {
      ...value,
      created_by: req.user.id,
      yarn_Sub_type_id: yarnSubType ? yarnSubType.id : null,
    },
    t
  );

  await t.commit();
  res.locals.message = `${value.yarn_company_name} yarn company created successfully`;
  return res
    .status(200)
    .json(
      new ApiResponse(200, { yarnComany }, "Yarn company created successfully")
    );
});

const updateYarnStockCompany = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-stock-company",
    opration: "update",
    user_id: req.user.id,
    company_id: req.query.company_id ?? 0,
  });

  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }
  const yarnCompanySchema = Joi.object({
    yarn_type: Joi.string().optional(),
    yarn_Sub_type: Joi.string().optional(),
    luster_type: Joi.string().optional(),
    yarn_color: Joi.string().optional(),
    yarn_count: Joi.number().optional(),
    yarn_denier: Joi.number().optional(),
    filament: Joi.number().optional(),
    hsn_no: Joi.string().optional(),
    avg_daily_stock: Joi.number().optional(),
    stock_date: Joi.date().optional(),
    is_active: Joi.boolean().optional(),
  });

  const { value, error } = yarnCompanySchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  let yarnColor = null;

  if (value.yarn_color) {
    yarnColor = await yarnStockCompanyService.findOneYarnColor({
      where: {
        yarn_color: value.yarn_color,
      },
    });
    if (!yarnColor) {
      yarnColor = await yarnStockCompanyService.createYarnColor(
        { yarn_color: value.yarn_color },
        t
      );
    }
  }

  let yarnSubType = null;
  if (value.yarn_Sub_type) {
    yarnSubType = await yarnStockCompanyService.findOneYarnSubType({
      where: {
        yarn_sub_type_name: value.yarn_Sub_type,
      },
    });
    if (!yarnSubType) {
      yarnSubType = await yarnStockCompanyService.createYarnSubType(
        { yarn_sub_type_name: value.yarn_Sub_type },
        t
      );
    }
  }
  let yarn_Sub_type_id = yarnSubType && yarnSubType.id;

  const yarnComany = await yarnStockCompanyService.updateYarnCompany(
    { ...value, yarn_Sub_type_id },
    {
      where: {
        id: +req.params.id,
      },
    },
    t
  );

  await t.commit();
  res.locals.message = `${yarnComany.dataValues.yarn_company_name} yarn company updated successfully`;
  return res
    .status(200)
    .json(
      new ApiResponse(200, { yarnComany }, "Yarn company updated successfully")
    );
});

const getYarnStockCompanyById = catchAsync(async (req, res) => {
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-stock-company",
    opration: "read",
    user_id: req.user.id,
    company_id: req.query.company_id ?? 0,
  });

  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }
  const yarnComany = await yarnStockCompanyService.findOneYarnCompany({
    where: {
      id: +req.params.id,
    },
  });

  if (!yarnComany) {
    throw new ApiError(404, "yarn company not found");
  }
  return res
    .status(200)
    .json(
      new ApiResponse(200, { yarnComany }, "yarn company fetch successfully")
    );
});

const getYarnStockCompanyList = catchAsync(async (req, res) => {
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-stock-company",
    opration: "read",
    user_id: req.user.id,
    company_id: req.query.company_id ?? 0,
  });

  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }
  const company_id = +req.params.company_id;
  let { page, pageSize, search, sortOn, sortOrder } = req.query;
  let condition = { company_id };

  if (sortOn && sortOrder) {
    sortOn = sortOn;
    sortOrder = sortOrder;
  } else {
    sortOn = "id";
    sortOrder = "DESC";
  }
  if (search) {
    condition[Op.or] = {
      [Op.or]: [
        {
          yarn_type: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          yarn_Sub_type: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          luster_type: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          yarn_color: {
            [Op.like]: `%${search}%`,
          },
        },
      ],
    };
  }
  let order = [[sortOn, sortOrder]];
  const yarnComanyList = await yarnStockCompanyService.getAllYarnCompany(
    condition,
    { page, pageSize },
    order
  );
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { yarnComanyList },
        "yarn company list fetch successfully"
      )
    );
});

const deleteYarnStockCompany = catchAsync(async (req, res) => {
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-stock-company",
    opration: "delete",
    user_id: req.user.id,
    company_id: req.query.company_id ?? 0,
  });
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }
  const yarnComany = await yarnStockCompanyService.deleteYarnCompany({
    where: { id: +req.params.id },
  });
  return res
    .status(200)
    .json(
      new ApiResponse(200, { yarnComany }, "Yarn company deleted successfully")
    );
});

const getYarnSubTypeList = catchAsync(async (req, res) => {
  const yarnSubTypeList = await yarnStockCompanyService.getAllYarnSubType();
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { yarnSubTypeList },
        "yarn sub type list fetch successfully"
      )
    );
});

const getYarnColorList = catchAsync(async (req, res) => {
  const yarnColorList = await yarnStockCompanyService.getAllYarnColor();
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { yarnColorList },
        "yarn color list fetch successfully"
      )
    );
});

const getYarnCompanyDropDownList = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  
  const tfo_report_filter = req.query.tfo_report_filter;
  let condition = {
    company_id,
    is_active: true,
  } 
  if(tfo_report_filter) {
    let rows = await reportService.getDailyTfoReportList({
      attributes: [[models.sequelize.literal('DISTINCT yarn_stock_company_id'), 'yarn_stock_company_id']]
    })

    condition.id = rows.map(row => row.yarn_stock_company_id)
  }
   
  const yarn_company_id = req.query.yarn_company_id ?? 0
  const yarnCompanyList = await yarnStockCompanyService.getYarnDropDownQuery({
    where: condition,
    attributes: [
      "yarn_company_name",
      [
        models.Sequelize.literal(`JSON_ARRAYAGG(
                JSON_OBJECT(
                    'yarn_company_id', id,
                    'yarn_count', yarn_count,
                    'yarn_denier', yarn_denier,
                    'filament', filament,
                    'luster_type', luster_type,
                    'yarn_color', yarn_color,
                    'avg_daily_stock', avg_daily_stock,
                    'pending_quantity', COALESCE((
                        SELECT SUM(pending_quantity) 
                        FROM yarn_orders 
                        WHERE yarn_orders.yarn_stock_company_id = yarn_stock_company.id
                    ), 0),
                    'current_stock', COALESCE((
                        SELECT current_stock 
                        FROM yarn_stock_reports 
                        WHERE yarn_stock_reports.yarn_company_id = yarn_stock_company.id AND yarn_stock_reports.deletedAt IS NULL AND yarn_stock_company.deletedAt IS NULL
                    ),0),
                    'is_selected', CASE WHEN id = ${yarn_company_id} THEN true ELSE false END
                )
            )`),
        "yarn_details",
      ],
    ],
    group: ["yarn_company_name"],
  });
  
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { yarnCompanyList },
        "yarn company list fetch successfully"
      )
    );
});

// yarn stock report

const createYarnStockReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();

  const yarnStockReportSchema = Joi.object({
    report_date: Joi.date().required(),
    yarn_company_id: Joi.number().integer().required(),
    cartoon: Joi.number().integer().required(),
    current_stock: Joi.number().integer().required(),
    require_stock: Joi.number().integer().required(),
    lot_no: Joi.string().allow(null).optional(),
    is_confirm: Joi.boolean().optional(),
  });

  const { value, error } = yarnStockReportSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  let yarnCompany = await yarnStockCompanyService.findOneYarnCompany({
    where: {
      id: value.yarn_company_id,
    },
  });

  if (!yarnCompany) {
    throw new ApiError(404, "yarn company not found");
  }

  const existReport = await yarnStockCompanyService.findOneYarnStockReport({
    where: {
      yarn_company_id: value.yarn_company_id,
    },
    include: [
      {
        model: models.yarn_stock_company,
      },
    ],
  });

  let yarnStockReport;
  if (existReport) {
    yarnStockReport = await yarnStockCompanyService.updateYarnStockReport(
      {...value, is_confirm : false},
      {
        where: {
          id: existReport.id,
        },
      },
      t
    );
  } else {
    yarnStockReport = await yarnStockCompanyService.createYarnStockReport(
      { ...value, created_by: req.user.id },
      t
    );
  }
  await t.commit();
  res.locals.message = "Yarn stock report confirmed successfully";
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {
          yarnStockReport: {
            ...yarnStockReport.dataValues,
            yarn_stock_company: yarnCompany,
          },
        },
        "Yarn stock report created successfully"
      )
    );
});

const getYarnStockReportById = catchAsync(async (req, res) => {
  const report_id = +req.params.yarn_company_id;

  const yarnStockReport = await yarnStockCompanyService.findOneYarnStockReport({
    where: {
      yarn_company_id: report_id,
    },
    include: [
      {
        model: models.yarn_stock_company,
      },
    ],
  });

  if (!yarnStockReport) {
    throw new ApiError(404, "yarn stock report not found");
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { yarnStockReport },
        "yarn stock report fetch successfully"
      )
    );
});

const getYarnStockReportList = catchAsync(async (req, res) => {
  const company_id = +req.params.company_id;
  let { page, pageSize, search, sortOn, sortOrder, fromDate, toDate } = req.query;
  if (sortOn && sortOrder) {
    sortOn = sortOn;
    sortOrder = sortOrder;
  } else {
    sortOn = "id";
    sortOrder = "DESC";
  }
  const companyCondition = {
    company_id,
  };
  const condition = {};
  let order = [[sortOn, sortOrder]];

  if(fromDate && toDate){
    condition.createdAt = createDateRange(fromDate, toDate)
  }

  if(search){
    companyCondition[Op.or] = [
      {
        yarn_company_name: {
          [Op.like]: `%${search}%`,
        },
      },
      {
        yarn_count: {
          [Op.like]: `%${search}%`,
        },
      },
      {
        yarn_denier: {
          [Op.like]: `%${search}%`,
        },
      }
    ]

    condition[Op.or] = [
      {
        lot_no: {
          [Op.like]: `%${search}%`,
        },
      },
      {
        require_stock: {
          [Op.like]: `%${search}%`,
        },
      },
      {
        current_stock: {
          [Op.like]: `%${search}%`,
        },
      }
    ]
  }
  const yarnStockReportList =
    await yarnStockCompanyService.getAllYarnStockReport(
      condition,
      companyCondition,
      { page, pageSize },
      order
    );

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { yarnStockReportList },
        "yarn stock report list fetch successfully"
      )
    );
});

const updateYarnStockReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();

  const yarnStockReportSchema = Joi.object({
    yarn_company_id: Joi.number().integer().required(),
    is_confirm: Joi.boolean().optional(),
    confirmedAt : Joi.date().optional(),
  });

  const { value, error } = yarnStockReportSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  let yarnCompany = await yarnStockCompanyService.findOneYarnCompany({
    where: {
      id: value.yarn_company_id,
    },
  });

  if (!yarnCompany) {
    throw new ApiError(404, "yarn company not found");
  }

  const existReport = await yarnStockCompanyService.findOneYarnStockReport({
    where: {
      yarn_company_id: value.yarn_company_id,
    },
    include: [
      {
        model: models.yarn_stock_company,
      },
    ],
  });

  let yarnStockReport;

  if(!value.is_confirm){
     value.confirmedAt = new Date();
  }

  if (existReport) {
    yarnStockReport = await yarnStockCompanyService.updateYarnStockReport(
      value,
      {
        where: {
          id: existReport.id,
        },
      },
      t
    );
  }
  await t.commit();

  res.locals.message = "Yarn stock report confirmed successfully";
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {
          yarnStockReport: {
            ...yarnStockReport.dataValues,
            yarn_stock_company: yarnCompany,
          },
        },
        "Yarn stock report confirmed successfully"
      )
    );
})

const deleteYarnStockReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();

  const yarnStockReport = await yarnStockCompanyService.findOneYarnStockReport({
    where: {
      id: +req.params.yarn_company_id
    },
  });

  if (!yarnStockReport) {
    throw new ApiError(404, "yarn stock report not found");
  }

  await yarnStockCompanyService.deleteYarnStockReport(
    {
      where : {
        id : yarnStockReport.id
      }
    }
  )

  await t.commit();
  res.locals.message = "yarn stock report deleted successfully";
  res.status(200).json({
    message : "yarn stock report deleted successfully"
  })
})


const yarnReciveCreate = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();
  const user = req.user;
  const { company_id } = req.query;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-receive-challan",
    opration: "create",
    user_id: user.id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(403, "you dont have permission to create yarn recive");
  }
  const yarnReciveSchema = Joi.object({
    yarn_stock_company_id: Joi.number().integer().required(),
    challan_no: Joi.string().required(),
    receive_quantity: Joi.number().integer().required(),
    lot_no: Joi.string().allow(null),
    receive_cartoon_pallet: Joi.number().required(),
    challan_date : Joi.date().optional()
  });

  const acceptArraySchema = Joi.array().items(yarnReciveSchema);

  const { value, error } = acceptArraySchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  for(let value of req.body){
    const yarnStockCompany = await yarnStockCompanyService.findOneYarnCompany({
      where: {
        id: value.yarn_stock_company_id,
        company_id,
      },
    });
  
    if (!yarnStockCompany) {
      throw new ApiError(404, "yarn stock company not found");
    }
  
    const yarnchallan = await yarnStockCompanyService.findYarnReciveById({
       where : {
         challan_no : value.challan_no,
         company_id
       }
    })
  
    if(yarnchallan) {
      throw new ApiError(404, "yarn recive challan already exist")
    }
    
    const yarnRecive = await yarnStockCompanyService.createYarnRecive(
      { ...value, created_by: user.id, company_id },
      t
    );
  }
  await t.commit();
  res.locals.message = "Yarn recive challan created successfully";
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {},
        "Yarn recive challan created successfully"
      )
    );
});

const yarnReciveMultipleChallanCreate = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    const permission = await permissionController.checkPermissionGranted({
      sub_module: "yarn-receive-challan",
      opration: "create",
      user_id,
      company_id
    })

    if (!permission) {
      throw new ApiError(403, "you dont have permission to create yarn recive");
    }
 

    const challan_id = +req.params.id
    const yarnReciveSchema = Joi.object({
      challan_no: Joi.string().required(),
      receive_quantity: Joi.number().integer().required(),
      receive_cartoon_pallet: Joi.number().required(),
    });

    const acceptArraySchema = Joi.array().items(yarnReciveSchema);

    const { value, error } = acceptArraySchema.validate(req.body);

    if(error) {
      throw new ApiError(401, error)
    }

    const yarnRecive = await models.yarn_receive_challans.findOne({
      where : {
        id : challan_id,
        company_id
      }
    })

    if(!yarnRecive) {
      throw new ApiError(404, "yarn recive challan not found")
    }

    await models.yarn_receive_challans.destroy({
      where : {
        id : challan_id
      }
    })

    for(let challan of value) {
       const {id, ...rest} = yarnRecive.dataValues 
       await models.yarn_receive_challans.create({
        ...rest, ...challan
       })
    }
  
    res.locals.message = "Mulitple yarn recive challan created successfully";
    return res.status(200).json(new ApiResponse(200, { yarnRecive }, "Mulitple yarn recive challan created successfully"))
})

const yarnReciveUpdate = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();
  const user = req.user;
  const { company_id } = req.query;
  const challan_id = +req.params.id;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-receive-challan",
    opration: "update",
    user_id: user.id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to update yarn receive");
  }

  const yarnReciveSchema = Joi.object({
    yarn_stock_company_id: Joi.number().integer().optional(),
    challan_no: Joi.string().optional(),
    receive_quantity: Joi.number().integer().optional(),
    lot_no: Joi.string().optional(),
    receive_cartoon_pallet: Joi.number().optional(),
    challan_date : Joi.date().optional()
  });

  const { value, error } = yarnReciveSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  const { id } = req.params; // Assuming the ID of the yarn receive entry is passed in the request parameters

  const yarnReciveToUpdate = await yarnStockCompanyService.findYarnReciveById({
    where: { id, company_id },
  });

  if (!yarnReciveToUpdate) {
    throw new ApiError(404, "Yarn receive entry not found");
  }

  // Update the yarn receive entry with the new values
  const updatedYarnRecive = await yarnStockCompanyService.updateyarnReciveById(
    { ...value },
    { where: { id, company_id } },
    t
  );

  await t.commit();
  res.locals.message = "Yarn recive challan updated successfully";
  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { yarnRecive: updatedYarnRecive },
        "Yarn receive updated successfully"
      )
    );
});

const yarnReciveList = catchAsync(async (req, res) => {
  let { page, pageSize,company_id, yarn_stock_company_id, search,toDate,fromDate, is_bill_created, sortOn, sortOrder, supplier_name, supplier_id } = req.query;
  let condition =  req.condition
  let yarnOrderCondition = {}
  let billCondition = {}


  if(fromDate && toDate){
    condition.createdAt = createDateRange(fromDate, toDate)
  }

   if(sortOn && sortOrder){
    sortOn = sortOn
    sortOrder = sortOrder
  }else{
    sortOn = "id"
    sortOrder = "DESC"
  }
  if (yarn_stock_company_id) {
    condition = {
      ...condition,
      yarn_stock_company_id 
    }
  }
  if (is_bill_created) {
    condition = {
      ...condition,
      is_bill_created : is_bill_created
    }
  }

  if(supplier_name){
    yarnOrderCondition.supplier_name = supplier_name
  }

  if(supplier_id){
    billCondition.supplier_company_id = supplier_id
  }
  if (search) {
    condition = {
      ...condition,
      [Op.or]: [
        { challan_no: { [Op.like]: `%${search}%` } },
        { lot_no: { [Op.like]: `%${search}%` } },
      ],
    };
  }

  let order = [[sortOn, sortOrder]];

  const query = {
    where: condition,
    attributes: {
      include: [
        [
          models.sequelize.literal(`
            EXISTS (
            SELECT 1
            FROM yarn_challan_return AS ysr
            WHERE ysr.yarn_challan_id = yarn_receive_challans.id
          )
          `),
          "has_yarn_sale_return",
        ],
      ],
    },
    include: [
      { model: models.yarn_stock_company },
      {
        model : models.yarn_challan_return,
        include : {
          model : models.debit_notes,
          required : true,
        }
      },
      {
        model: models.yarn_orders,
        where: yarnOrderCondition,
        required: supplier_name ? true : false,
      },
      {
        model: models.yarn_bill_detail,
        required: supplier_id ? true : false,
        include : {
          model : models.yarn_bills,
          where: billCondition,
          required : true,
          include : {
            model : models.users,
            as : "supplier",
            include : {
              model : models.supplier
            }
          }
        }
      },
    ],
  };
    

  let YarnReceiveChallans = await yarnStockCompanyService.getAllYarnRecive({...query, order})

  let challanCount = await yarnStockCompanyService.getAllYarnReciveCount(query)
 
  const startIndex = page * pageSize;
  const endIndex = startIndex + pageSize;
   
  const sumOfReciveQuantity = YarnReceiveChallans.reduce((sum, obj) => sum + obj.receive_quantity, 0);
  const sumOfCartoonPallet = YarnReceiveChallans.reduce((sum, obj) => sum + obj.receive_cartoon_pallet, 0);
  const paginatedYarnReceiveChallans = YarnReceiveChallans.slice(startIndex, endIndex);
  
  res.status(200).json(new ApiResponse(200, { row:paginatedYarnReceiveChallans, count:challanCount, sumOfReciveQuantity, sumOfCartoonPallet }, "yarn recive list fetch successfully"));
});

const yarnReciveById = catchAsync(async (req, res) => {
  const { company_id } = req.query;
  const { id } = req.params;
  const yarnRecive = await yarnStockCompanyService.findYarnReciveById({
    where: { id, company_id },
    include: [
      {
        model: models.yarn_stock_company
      },
      {
        model: models.users,
      },
      {
        model: models.yarn_bill_detail,
        required: false,
        include : {
          model : models.yarn_bills,
          required : true,
          include : {
            model : models.users,
            as : "supplier",
            include : {
              model : models.supplier
            }
          }
        }
      }

    ]
  });

  res
    .status(200)
    .json(
      new ApiResponse(200, { yarnRecive }, "yarn recive fetch successfully")
    );
});

const yarnReciveDelete = catchAsync(async (req, res) => {
  const { company_id } = req.query;
  const { id } = req.params;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-receive-challan",
    opration: "delete",
    user_id: req.user.id,
    company_id,
  });
  if (!permission) {
    throw new ApiError(403, "You don't have permission to delete yarn receive");
  }
  const yarnRecive = await yarnStockCompanyService.findYarnReciveById({
    where: { id, company_id },
  });
    if (!yarnRecive) {
      throw new ApiError(404, "yarn recive not found");
    }
    await yarnStockCompanyService.yarnReciveDelete({ where: { id, company_id } });
    res.locals.message = "Yarn recive challan deleted successfully";
    res
      .status(200)
      .json(new ApiResponse(200, undefined, "Yarn recive deleted successfully"));
});

const createYarnReciveBill = catchAsync(async (req, res) => {
  const { company_id } = req.query;
  const {bill_id} = req.query
  const user_id = req.user.id;
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-receive-bill",
    opration: bill_id ? "update" : "create",
    user_id,
    company_id,
  })

  if (!permission) {
    throw new ApiError(403, "You don't have permission to create yarn receive bill");
  }

  const billDetailSchema = Joi.array().items(
    Joi.object({
      yarn_challan_id: Joi.number().integer().required(),
      quantity_rate: Joi.number().precision(2).required(),
      quantity_amount: Joi.number().precision(2).required(),
    })
  )

  const yarnBillsSchema = Joi.object({
    receive_quantity: Joi.number().integer().required(),
    order_id: Joi.number().integer().required(),
    supplier_company_id: Joi.number().integer().required(), 
    invoice_no: Joi.string().required(),  
    bill_date: Joi.date().required(),
    due_date: Joi.date().required(),
    freight_value: Joi.number().precision(2).required(),
    freight_amount: Joi.number().precision(2).required(),
    is_discount: Joi.boolean().required(),
    discount_brokerage_value: Joi.number().precision(2).required(),
    discount_brokerage_amount: Joi.number().precision(2).required(),
    SGST_value: Joi.number().precision(2).required(),
    SGST_amount: Joi.number().precision(2).required(),
    CGST_value: Joi.number().precision(2).required(),
    CGST_amount: Joi.number().precision(2).required(),
    IGST_value: Joi.number().precision(2).required(),
    IGST_amount: Joi.number().precision(2).required(),
    TCS_value: Joi.number().precision(2).required(),
    TCS_amount: Joi.number().precision(2).required(),
    round_off_amount: Joi.number().precision(2).required(),
    net_amount: Joi.number().precision(2).required(),
    TDS_amount: Joi.number().precision(2).required(),
    after_TDS_amount: Joi.number().precision(2).required(),
}).unknown(true);

  const { error, value } = yarnBillsSchema.validate(req.body);

  const { value : multipleChllanDetail , error : billDetailError } = billDetailSchema.validate(req.body.multiple_challans) 

  if (error || billDetailError) {
    throw new ApiError(401, error || billDetailError);
  }

  const existBillForChallan = await yarnStockCompanyService.findOneYarnReciveBill({
    where : {
      yarn_challan_id : {
        [Op.in] : _.map(req.body.multiple_challans, 'yarn_challan_id')
      } ,
      company_id
    }
  })


  if(existBillForChallan && !bill_id){
    throw new ApiError(400, "Bill already exist for this challan.")
  }

  console.log("Order id related information");
  console.log(value.order_id);
  

  const isOrderFinished = await models.yarn_orders.findOne({
    where : {
        id : value.order_id,
        company_id,
        status : "FINISHED"
    }
  })

  if(isOrderFinished){
    throw new ApiError(400, "Yarn order is finished")
  }

  // const is_calculation_correct = await   yarnStockCompanyService.validateYarnReciveBillCalucation(value)

  const existBill = await yarnStockCompanyService.findOneYarnReciveBill({
    where : {
      invoice_no : value.invoice_no,
      company_id
    }
  })

  if(existBill && !bill_id){
    throw new ApiError(400, "invoice no already exist")
  }
  

  let challanCondition = {}
  if(req.body.multiple_challans.length === 1){
    challanCondition = { yarn_challan_id: req.body.multiple_challans[0].yarn_challan_id, company_id }
  }

  const challanDetail = await models.yarn_receive_challans.findOne({
    where : {
      id : req.body.multiple_challans[0].yarn_challan_id
    }
  })

  value.yarn_stock_company_id = challanDetail.yarn_stock_company_id

  let challan =  null;
  if(bill_id){
    challanCondition = {id : bill_id, company_id}
    challan = await yarnStockCompanyService.findOneYarnReciveBill({
      where: challanCondition
    })
  }
   

  const t = await models.sequelize.transaction();
  let yarnReciveBill;

  if(bill_id && !challan){
    throw new ApiError(404, "yarn recive bill not found")
  }

  if(!challan){
   yarnReciveBill = await yarnStockCompanyService.createYarnReciveBill({
    ...value, created_by : user_id, company_id
  },t)

  await models.yarn_bill_detail.bulkCreate(_.map(value.multiple_challans, (challan) => {
    return {
      bill_id : yarnReciveBill.id,
      yarn_challan_id : challan.yarn_challan_id,
      quantity_rate : challan.quantity_rate,
      quantity_amount : challan.quantity_amount
    }
  }), {
    transaction : t
  })
  
  if(yarnReciveBill){
    const yarnChallan = await yarnStockCompanyService.updateyarnReciveById({is_bill_created : true, yarn_order_id : value.order_id},{
      where : {
         id : {[Op.in] : _.map(value.multiple_challans , 'yarn_challan_id')}
      }
    },t)

    // update yarn bill detail 
    for(let item of value.multiple_challans){
      let challan = await models.yarn_receive_challans.findOne({
        where : {
          id : item.yarn_challan_id
        }
      })

      if(challan){
        await models.yarn_orders.update({
          pending_quantity : models.Sequelize.literal(`pending_quantity - ${challan.receive_quantity}`),
          pending_cartoon : models.Sequelize.literal(`pending_cartoon - ${challan.receive_cartoon_pallet}`),
          delivered_quantity : models.Sequelize.literal(`delivered_quantity + ${challan.receive_quantity}`),
          delivered_cartoon : models.Sequelize.literal(`delivered_cartoon + ${challan.receive_cartoon_pallet}`),
          status: models.Sequelize.literal(`CASE WHEN pending_quantity - ${challan.receive_quantity} <= 0 THEN 'FINISHED' ELSE status END`)
        },{
          where : {
            id : value.order_id, company_id
          }
        },t)
      }
    }
   }


  }else{
    await models.yarn_bill_detail.destroy({
      where : {
        yarn_challan_id : {
          [Op.in] : _.map(value.multiple_challans , 'yarn_challan_id')
        }
      }
    },{ transaction : t })

    yarnReciveBill = await yarnStockCompanyService.updateYarnReciveBill({
      ...value, created_by : user_id, company_id
    }, {where : challanCondition},t)

    await models.yarn_bill_detail.bulkCreate(_.map(value.multiple_challans, (challan) => {
      return {
        bill_id : yarnReciveBill.id,
        yarn_challan_id : challan.yarn_challan_id,
        quantity_rate : challan.quantity_rate,
        quantity_amount : challan.quantity_amount
      }
    }), {
      transaction : t
    })
  }

  if(!yarnReciveBill){
    throw new ApiError(401, "Yarn recive bill not created")
  }

  await t.commit();
  let message = bill_id ? "Yarn recive bill updated successfully" : "Yarn recive bill created successfully"
  res.locals.message = message
  res.status(200).json(new ApiResponse(200, {yarnReciveBill}, message))
})

const createYarnReciveManualBill = catchAsync(async (req, res) => {
  const { company_id } = req.query;
  const { bill_id } = req.query;
  const user_id = req.user.id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "yarn-receive-bill",
    opration: bill_id ? "update" : "create",
    user_id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to create yarn receive bill");
  }

  const yarnBillsSchema = Joi.object({
    receive_quantity: Joi.number().integer().required(),
    supplier_company_id: Joi.number().integer().required(),
    invoice_no: Joi.string().required(),
    bill_date: Joi.date().required(),
    due_date: Joi.date().required(),
    freight_value: Joi.number().precision(2).required(),
    freight_amount: Joi.number().precision(2).required(),
    is_discount: Joi.boolean().required(),
    discount_brokerage_value: Joi.number().precision(2).required(),
    discount_brokerage_amount: Joi.number().precision(2).required(),
    SGST_value: Joi.number().precision(2).required(),
    SGST_amount: Joi.number().precision(2).required(),
    CGST_value: Joi.number().precision(2).required(),
    CGST_amount: Joi.number().precision(2).required(),
    IGST_value: Joi.number().precision(2).required(),
    IGST_amount: Joi.number().precision(2).required(),
    TCS_value: Joi.number().precision(2).required(),
    TCS_amount: Joi.number().precision(2).required(),
    round_off_amount: Joi.number().precision(2).required(),
    net_amount: Joi.number().precision(2).required(),
    TDS_amount: Joi.number().precision(2).required(),
    after_TDS_amount: Joi.number().precision(2).required(),
    yarn_stock_company_id: Joi.number().required(), 
    receive_cartoon_pallet: Joi.number().required(), 
    lot_no: Joi.string().allow(null), 
    rate: Joi.number().required(), 
    amount: Joi.number().required()
  }).unknown(true);

  const { error, value } = yarnBillsSchema.validate(req.body);

  //  Check challan number already exists or not 
  const isExistsYarnChallan = await models.yarn_receive_challans.findOne({
    where: {
      company_id: company_id, 
      challan_no: value.invoice_no
    }
  })

  if (isExistsYarnChallan){
    throw new ApiError(401, "Yarn receive exists with this challan number") ; 
  }

  //  Check bill number already exists or not 
  const isExistsYarnBill = await models.yarn_bills.findOne({
    where:{
      company_id: company_id, 
      invoice_no: value.invoice_no
    }
  }) ; 

  if (isExistsYarnBill){
    throw new ApiError(401, "Yarn bill exists with this bill number") ; 
  }

  const t = await models.sequelize.transaction();

  // Create yarn receive challan 
  const yarnReceiveChallan = await yarnStockCompanyService.createYarnRecive({
    company_id: company_id, 
    created_by: user_id, 
    challan_no: value.invoice_no, 
    yarn_stock_company_id: value.yarn_stock_company_id, 
    receive_quantity: value.receive_quantity, 
    lot_no: value.lot_no,
    is_bill_created: true, 
    challan_date: value.bill_date, 
    is_manually: true
  }, t) ; 

  // Create yarn receive bill related inforamtion 
  const yarnReceiveBill = await yarnStockCompanyService.createYarnReciveBill({
    company_id : company_id, 
    created_by: user_id, 
    receive_quantity: value.receive_quantity, 
    yarn_stock_company_id: value.yarn_stock_company_id,
    supplier_company_id: value.supplier_company_id, 
    invoice_no: value.invoice_no, 
    bill_date: value.bill_date, 
    due_date: value.due_date,
    yarn_challan_id: yarnReceiveChallan.id, 
    freight_value: value.freight_value, 
    freight_amount: value.freight_amount, 
    is_discount: value.is_discount, 
    discount_brokerage_value: value.discount_brokerage_value,
    discount_brokerage_amount: value.discount_brokerage_amount, 
    SGST_amount: value.SGST_amount, 
    SGST_value: value.SGST_value, 
    CGST_amount: value.CGST_amount, 
    CGST_value: value.CGST_value, 
    IGST_amount: value.IGST_amount, 
    IGST_value: value.IGST_value, 
    round_off_amount: value.round_off_amount, 
    net_amount : value.net_amount, 
    TDS_amount: value.TDS_amount,
    after_TDS_amount: value.after_TDS_amount, 
    quantity_rate: value.rate , 
    quantity_amount: value.amount, 
    TCS_value: 0, 
    TCS_amount: 0, 
    is_manually: true
  }, t) ; 

  await t.commit();
  
  let message = "Yarn receive bill created successfully";
  res.locals.message = message;
  res.status(200).json(new ApiResponse(200, { yarnReceiveBill }, message));
});

const getYarnReceiveLastBillInfo = catchAsync(async (req, res) => {
  const {company_id} = req.query ; 

  const lastChallanNo = await models.yarn_receive_challans.findOne({
    where: {
      company_id: company_id
    }, 
    order: [["id", "DESC"]], 
    attributes: ["challan_no"]
  }); 

  const lastBillNo = await models.yarn_bills.findOne({
    where: {
      company_id: company_id
    }, 
    order: [["id", "DESC"]], 
    attributes: ["invoice_no"]
  })

  return res
        .status(200)
        .json(new ApiResponse(200, {
            challan: lastChallanNo, 
            bill: lastBillNo
        },"Yarn bill last bill information fetch successfully"));
})

const yarnReciveBillList = catchAsync(async (req, res) => {
   let {page, pageSize, company_id, is_paid, supplier_name, supplier_id , yarn_stock_company_id, bill_from , bill_to, sortOn, sortOrder, bill_id} = req.query

   let condition = { company_id }
   let supplierCondition = {}

   if(bill_id){
      condition.id = bill_id
   }

   if(sortOn && sortOrder){
      sortOn = sortOn
      sortOrder = sortOrder
   }else{
      sortOn = 'id'
      sortOrder = 'DESC'
   }
   if(is_paid){
      condition.is_paid = is_paid
   }

   if(supplier_name){
      supplierCondition.supplier_name = supplier_name
   }

   if(supplier_id){
      supplierCondition.id = supplier_id
   }

   if(yarn_stock_company_id){
      condition.yarn_stock_company_id = yarn_stock_company_id
   }

   if(bill_from && bill_to){
      condition.bill_date = {
         [Op.between] : [bill_from, bill_to]
      }
   }

   let query = {
       where : condition,
       include : [
        {
           model : models.yarn_orders 
        }, 
        {
          model : models.yarn_stock_company
        },
        {
           model : models.yarn_bill_detail,
           required : true,
           include : [
              {
                 model : models.yarn_receive_challans
              }
           ]
        },
        {
          model : models.users,
          as : 'supplier',
          required : true,
          include : [
            {
              model : models.supplier,
              where : supplierCondition,
              required : true
            }
          ]
        }
      ]
   }
  const order = [[sortOn, sortOrder]]
   const rows = await yarnStockCompanyService.findAllYarnReciveBill({...query, order})

   const count = await yarnStockCompanyService.countYarnReciveBill(query)

   let startIndex = page * pageSize
   let endIndex = (page + 1) * pageSize

   let row = rows.slice(startIndex, endIndex)

   let totalQuantity = rows.reduce((acc, item) => {
      let sum = 0

      item?.yarn_bill_details.map((detail) => {
         sum += Number(detail.yarn_receive_challan?.receive_quantity || 0)
      })
      return acc + sum
   }, 0)


   let total_amount = rows.reduce((acc, item) => {
      return acc + Number(item.freight_amount)
   }, 0)

   let amount_include_gst = rows.reduce((acc, item) => {
      return acc + Number(item.net_amount)
   }, 0)

   res.status(200).json(new ApiResponse(200, {row, count, totalQuantity, total_amount, amount_include_gst}, "Yarn recive bill list found successfully"))
})

const yarnReciveBillById = catchAsync(async (req, res) => {
   const {company_id} = req.query
   const bill_id = req.params.id
   const yarnReciveBill = await yarnStockCompanyService.findOneYarnReciveBill({
      where : {
         id : bill_id,
         company_id
      },
      include : [
        {
           model : models.yarn_orders 
        }, 
        {
          model : models.yarn_bill_detail,
          required : true,
          include : [
             {
                model : models.yarn_receive_challans
             }
          ]
       },
        {
          model : models.companies,
        },
        {
          model : models.users,
          as : 'supplier',
          include : [
            {
              model : models.supplier
            }
          ]
        }
      ]
   })

   if(!yarnReciveBill){
      throw new ApiError(401, "Yarn recive bill not found")
   }

   const {rate} = yarnReciveBill.yarn_bill_details.reduce((acc, item) => {
      return {
         rate : acc.rate + item.quantity_rate
      }
   }, {rate : 0})

   let avg_rate = rate / yarnReciveBill.yarn_bill_details.length

   res.status(200).json(new ApiResponse(200, {yarnReciveBill,rate : avg_rate, quantity : yarnReciveBill.receive_quantity}, "Yarn recive bill found successfully"))
})

const yarnReciveBillDelete = catchAsync(async (req, res) => {
   const {company_id} = req.query
   const bill_id = req.params.id
   const user_id = req.user.id
   const permission = await permissionController.checkPermissionGranted({
      sub_module: 'yarn-recive-bill',
      opration: "delete",
      user_id,
      company_id
   })

   if (!permission && req.user.role_id != 1) {
      throw new ApiError(403, "You don't have permission to delete yarn recive bill");
   }

   const t = await models.sequelize.transaction();

   const bill =  await yarnStockCompanyService.findOneYarnReciveBill({
     where : {
        id : bill_id, company_id
     },
     include : [
      {
        model : models.yarn_bill_detail,
        required : true,
        include : [
           {
              model : models.yarn_receive_challans
           }
        ]
     }
     ]
   })

   if(!bill){
      throw new ApiError(401, "Yarn recive bill not found Or deleted already")
   }


   for (const value of bill.yarn_bill_details) {
     let challan = await models.yarn_receive_challans.findOne({
       where: {
         id: value.yarn_challan_id
       },
     });
     if (challan) {
       await models.yarn_orders.update(
         {
           pending_quantity: models.Sequelize.literal(
             `pending_quantity + ${challan.receive_quantity}`
           ),
           pending_cartoon: models.Sequelize.literal(
             `pending_cartoon + ${challan.receive_cartoon_pallet}`
           ),
           delivered_quantity: models.Sequelize.literal(
             `delivered_quantity - ${challan.receive_quantity}`
           ),
           delivered_cartoon: models.Sequelize.literal(
             `delivered_cartoon - ${challan.receive_cartoon_pallet}`
           ),
           status: models.Sequelize.literal(
             `CASE WHEN pending_quantity + ${challan.receive_quantity} > 0 THEN 'PENDING' ELSE status END`
           ),
         },
         {
           where: {
             id: challan.yarn_order_id,
             company_id,
           },
         }, {
           transaction: t
          }
       );

       const yarnOrder = await yarnStockCompanyService.updateyarnReciveById({is_bill_created : false, yarn_order_id : null},{
        where : {
           id : value.id, company_id
        }
      },t)
     }
   }

   const yarnReciveBill = await yarnStockCompanyService.deleteYarnReciveBill({
      where : {
         id : bill_id , company_id
      }
   },t)
   
   await t.commit();
   res.locals.message = 'Yarn recive bill deleted successfully';
   res.status(200).json(new ApiResponse(200, {yarnReciveBill}, "Yarn recive bill deleted successfully"))
   
})


const getYarnCompanyNameList = catchAsync(async (req, res) => {
    const yarn_company_name_list = await models.yarn_company_name_list.findAll()
    res.status(200).json(new ApiResponse(200, {yarn_company_name_list}, "yarn company name list found successfully"))
})

const createYarnCompanyName = catchAsync(async (req, res) => {
    let yarn_company_name = req.body.company_name
    
    if(!yarn_company_name){
        throw new ApiError(400, "company name is required")
    }

    const exist = await models.yarn_company_name_list.findOne({
        where : {
          yarn_company_name : yarn_company_name.toLowerCase()
        }
    })

    if(exist){
      return res.status(200).json(new ApiResponse(200, {company_name : exist}, "yarn company name created successfully"))  
    }

    const company_name = await models.yarn_company_name_list.create({
      yarn_company_name : yarn_company_name.toLowerCase(), 
    })

    return res.status(200).json(new ApiResponse(200, {company_name}, "yarn company name created successfully"))
})


const yarnReciveReturnCreate = catchAsync(async (req, res) => {
   const {company_id} = req.query
   const user_id = req.user.id
   const permission = await permissionController.checkPermissionGranted({
      sub_module: 'yarn-recive-return',
      opration: "create",
      user_id,
      company_id
   })

   if (!permission && req.user.role_id != 1) {
      throw new ApiError(403, "You don't have permission to create yarn recive return");
   }

   const yarnChallanReturnSchema = Joi.object({
    yarn_challan_id: Joi.number().integer().positive().required(),
    return_quantity: Joi.number().positive().default(0),
    return_cartoon: Joi.number().positive().default(0),
    createdAt: Joi.string().allow(null).optional(),
  });

  const { error, value } = yarnChallanReturnSchema.validate(req.body)

  if (error) {
    throw new ApiError(400, error)
  }

  
  if(!value.yarn_challan_id || !await models.yarn_receive_challans.findOne({
    where : {
      id : value.yarn_challan_id,
      company_id,
      is_bill_created : true
    }
  })){
    throw new ApiError(400, "Yarn recive challan not found")
  }


  const yarnChallanDetail = await models.yarn_receive_challans.findOne({
    where : {
      id : value.yarn_challan_id,
      company_id,
      is_bill_created : true
    },
    include : [
      {
        model : models.yarn_bill_detail,
        include : [
          {
           model : models.yarn_bills     
      }] 
      }
    ]
  })

  if(yarnChallanDetail){
    if(yarnChallanDetail?.is_return){
      throw new ApiError(400, "Yarn recive challan already return")
    }
  }


 const yarn_return = await models.yarn_challan_return.create({
    ...value, created_by : user_id , company_id
  })

  await models.yarn_receive_challans.update({
    is_return : true,
    yarn_challan_return_id : yarn_return.id
  },{
    where : {
      id : value.yarn_challan_id,
      company_id
    }
  })

  const orderDetail = await models.yarn_orders.findOne({
    where : {
      id : yarnChallanDetail?.yarn_bill_detail?.yarn_bill?.order_id,
      company_id
    }
  })

  const debitNoteNumber = await accountService.getLastDebitNoteNumber(company_id);

  let amount = 0
  amount = Number(yarn_return.return_quantity) * Number(orderDetail?.rate ?? 0) ;
  
  let freight_value = yarnChallanDetail?.yarn_bill_detail?.yarn_bill?.freight_value ; 
  let freight_amount = (+amount * + freight_value) ; 
  amount = +amount + freight_amount ; 

  const SGST_value = yarnChallanDetail?.yarn_bill_detail?.yarn_bill?.SGST_value ; 
  const CGST_value = yarnChallanDetail?.yarn_bill_detail?.yarn_bill?.CGST_value ; 
  const IGST_value = yarnChallanDetail?.yarn_bill_detail?.yarn_bill?.IGST_value ; 
  const TCS_value = yarnChallanDetail?.yarn_bill_detail?.yarn_bill?.TCS_value ; 

  const billReturnInfo = calculateFinalNetAmount(
    amount, 
    SGST_value, 
    CGST_value, 
    IGST_value, 
    TCS_value || 0,  
    0
  )


  // let SGST_amount = (amount * 2.50)/100

  // const net_amount_without_roundoff = amount + (2 * SGST_amount) 
  // const net_amount = Math.round(net_amount_without_roundoff) 

  // TODO : add credit note here
  const debitNoteObject = {
    company_id,
    created_by: user_id,
    supplier_id: yarnChallanDetail?.yarn_bill_detail?.yarn_bill?.supplier_company_id,
    model: "yarn_bills",
    bill_id : yarnChallanDetail?.yarn_bill_detail?.yarn_bill?.id,
    debit_note_number: debitNoteNumber,
    debit_note_type: "yarn_return",
    quality_id: null,
    gray_order_id: null,
    return_id: yarn_return.id,
    total_taka: yarn_return.return_cartoon,
    total_meter : yarn_return.return_quantity,
    SGST_value: SGST_value,
    SGST_amount: billReturnInfo?.sgstAmount,
    amount,
    CGST_value: CGST_value,
    CGST_amount : billReturnInfo?.cgstAmount,
    net_amount: billReturnInfo?.roundedNetAmount,
    invoice_no : yarnChallanDetail?.yarn_bill_detail?.yarn_bill?.invoice_no,
    round_off_amount : billReturnInfo?.roundOffValue,
    net_rate: orderDetail?.rate,
    yarn_receive_challan_id : value.yarn_challan_id,
    yarn_return_id : yarn_return.id,
    yarn_company_id : yarnChallanDetail?.yarn_stock_company_id, 
    IGST_value: IGST_value, 
    IGST_amount: billReturnInfo?.igstAmount, 
    tcs_value: TCS_value || 0, 
    tcs_amount: billReturnInfo?.tcsAmount, 
    particular_name: "Yarn Return",
  }

const debitNote = await models.debit_notes.create(debitNoteObject)
   return res.status(200).json(new ApiResponse(200, yarn_return, "yarn recive return created successfully"))
  })


const yarnCompanyEntriesDetail =  catchAsync(async (req, res) => {
  const {company_id} = req.query
  const user_id = req.user.id
  const yarn_company_id =  req.query.yarn_company_id
   

  let yarnReceiveChallansResult = await models.sequelize.query(`SELECT COUNT(*) AS total_challan FROM yarn_receive_challans yrc
    WHERE yrc.yarn_stock_company_id = ${yarn_company_id} AND company_id=${company_id}`,{
    type : models.sequelize.QueryTypes.SELECT
  })

  let total_challan = yarnReceiveChallansResult[0].total_challan

  let yarnOrderResult = await models.sequelize.query(`SELECT COUNT(*) AS total_order FROM yarn_orders y
    WHERE y.yarn_stock_company_id = ${yarn_company_id} AND company_id=${company_id} AND y.status="PENDING"`,{
    type : models.sequelize.QueryTypes.SELECT
  })

  let total_order = yarnOrderResult[0].total_order

  let yarnSentResult = await models.sequelize.query(`SELECT COUNT(jysd.id) AS yarn_sent_count 
    FROM job_yarn_sent jys
    JOIN job_yarn_sent_details jysd ON jysd.job_yarn_sent_id = jys.id
    WHERE jys.company_id = ${company_id} AND jysd.yarn_company_id =${yarn_company_id}`,{
    type : models.sequelize.QueryTypes.SELECT
  })

  let yarnSentCount = yarnSentResult[0].yarn_sent_count

  let qualityResult = await models.sequelize.query(`SELECT COUNT(iwd.id) AS iwd_total, COUNT(iwft.id) AS iwft_total FROM inhouse_quality iq
    JOIN inhouse_waraping_details iwd ON iwd.quality_id=iq.id
    JOIN inhouse_weft_details iwft ON iwft.quality_id=iq.id
    WHERE iq.company_id=${company_id} AND (iwd.yarn_stock_company_id=${yarn_company_id} OR iwft.yarn_stock_company_id=${yarn_company_id})`,{
    type : models.sequelize.QueryTypes.SELECT
  })

  let quality_involved = qualityResult[0].iwd_total + qualityResult[0].iwft_total 

  let yarnSaleResult = await models.sequelize.query(`SELECT COUNT(*) AS sale_total FROM yarn_sales ys
    WHERE ys.yarn_company_id=${yarn_company_id} AND ys.company_id=${company_id}`,{
    type : models.sequelize.QueryTypes.SELECT
  })


  const yarnStockReportResponse = await models.yarn_stock_reports.findAll({
    where : {
      yarn_company_id : yarn_company_id
    }
  })  

  const yarn_stock_report = yarnStockReportResponse.length

  const beamOrders = await models.size_beam_orders.findAll({
    where : {
      company_id,
      yarn_stock_company_id : yarn_company_id
    }
  })

  const send_beam_pipe_order = beamOrders.length

  let sale_total = yarnSaleResult[0].sale_total
  res.status(200).json(new ApiResponse(200, {total_challan, total_order, yarnSentCount, quality_involved, sale_total, yarn_stock_report, send_beam_pipe_order}, "yarn company entries detail"))
})


module.exports = {
  createYarnStockCompany,
  updateYarnStockCompany,
  getYarnStockCompanyById,
  getYarnStockCompanyList,
  getYarnSubTypeList,
  getYarnColorList,
  createYarnStockReport,
  getYarnStockReportById,
  getYarnStockReportList,
  deleteYarnStockCompany,
  getYarnCompanyDropDownList,
  yarnReciveCreate,
  yarnReciveUpdate,
  yarnReciveList,
  yarnReciveById,
  yarnReciveDelete,
  createYarnReciveBill,
  yarnReciveBillList,
  yarnReciveBillById,
  yarnReciveBillDelete,
  updateYarnStockReport,
  createYarnCompanyName,
  getYarnCompanyNameList,
  deleteYarnStockReport,
  yarnReciveMultipleChallanCreate,
  yarnReciveReturnCreate,
  yarnCompanyEntriesDetail, 
  createYarnReciveManualBill, 
  getYarnReceiveLastBillInfo
};
