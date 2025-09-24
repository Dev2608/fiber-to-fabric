const Joi = require('joi');
const catchAsync = require("../../utils/catchAsync")
const models = require('../../models')
const { ApiResponse } = require("../../utils/apiResponse")
const { user_role, user_role_id } = require("../../constants/user_role")
const pagination = require("../../utils/pagination")
const { Op, where, QueryTypes } = require("sequelize")
const { yarnStockCompanyService, companyService, reportService, machineService, userService, qualityMasterService, permissionService } = require("../../services")
const ApiError = require("../../utils/apiError")
const _ = require("lodash");
const permissionController = require('../permission.controller');
const { getPaymentStatementVoucherNo } = require('../../services/company.service');
const { createDateRange } = require('../../utils/fromAndToParser');

const createOtherReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "other-report",
    opration: "create",
    user_id: req.user.id,
    company_id: req.query.company_id
  })
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const otherReportSchema = Joi.object({
    company_id: Joi.number().integer().min(1).required(),
    report_date: Joi.date().optional(),
    notes: Joi.string().optional(),
  })

  const { value, error } = otherReportSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error)
  }

  const otherReport = await reportService.createOtherReport({ ...value, created_by: req.user.id }, t)
  await t.commit();

  res.locals = {
    message: "Other report created successfully"
  }
  return res.status(201).json(new ApiResponse(201, { otherReport }, "Other report created successfully"))
})

const getOtherReports = catchAsync(async (req, res) => {
  let { page, pageSize, search, sortOn, sortOrder, from , to } = req.query
  const condition = {
    company_id: +req.params.company_id
  }

  if(from && to){
    condition.createdAt = createDateRange(from, to)
  }
  if (sortOn && sortOrder) {
    sortOn = sortOn
    sortOrder = sortOrder
  } else {
    sortOn = "id"
    sortOrder = "DESC"
  }
  if (search) {
    condition[Op.or] = [
      {
        notes: {
          [Op.like]: `%${search}%`
        },
        report_date: {
          [Op.like]: `%${search}%`
        }
      }
    ]
  }
  let order = [[sortOn, sortOrder]]
  const otherReportList = await reportService.findAllOtherReport(condition, { page, pageSize }, order)
  return res.status(200).json(new ApiResponse(200, { otherReportList }, "other reports fetch successfully"))
})

const getOtherReportById = catchAsync(async (req, res) => {
  const report_id = req.params.id
  const report = await reportService.findOneOtherReport({
    where: {
      id: report_id
    }
  })
  if (!report) {
    throw new ApiError(404, "report not found")
  }
  return res.status(200).json(new ApiResponse(200, { report }, "report fetch successfully"))
})

const updateOtherReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();
  const report_id = req.params.id
  const otherReportSchema = Joi.object({
    report_date: Joi.date().optional(),
    notes: Joi.string().optional(),
    is_confirm : Joi.boolean().optional()
  })

  const { value, error } = otherReportSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error)
  }

  const otherReport = await reportService.updateOtherReport(value, {
    where: {
      id: report_id
    }
  }, t)

  await t.commit();
  res.locals.message = "Other report updated successfully"
  return res.status(200).json(new ApiResponse(200, { otherReport }, "Other report updated successfully"))

})

const deleteOtherReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();
  const report_ids = req.body.report_ids
  const report = await reportService.deleteOtherReport({
    where: {
      id: {
        [Op.in]: report_ids
      }
    }
  }, t)

  if (!report) {
    throw new ApiError(404, "report not found")
  }

  await t.commit();
  res.locals.message = "Other report deleted successfully"
  return res.status(200).json(new ApiResponse(200, { report }, "Other report deleted successfully"))
})



const getEmployeeAttandanceReport = catchAsync(async (req, res) => {
  const company_id = req.query.company_id;
  const user_id = req.user.id;
  let { page, pageSize, search, fromDate, toDate, sortOn, sortOrder } =
    req.query;

  let condition = {
    company_id,
  };

  let abstentEmployeeCondition = {};

  if (search) {
    const findAttandanceReport = await reportService.findSearchEmployeeAttendanceReport({ search })
    condition.id = { [Op.in]: findAttandanceReport.map(item => item.id) }
  }

  if (fromDate && toDate) {
    condition.createdAt = createDateRange(fromDate, toDate)

  }

  if (!sortOn || !sortOrder) {
    sortOn = "id";
    sortOrder = "DESC";
  }

  const query = {
    where: condition,
    include: [
      { model: models.users, required: false },
      { model: models.machines, required: false },
      { model: models.companies, required: false },
      {
        model: models.report_absentees,
        include:
        {
          model: models.users,
          required: false
        }
      },
    ],
  };


  const employeeAttendanceReportList =
    await reportService.findAllEmployeeAttendanceReportByQuery(
      pagination(
        {
          ...query,
          order: [[sortOn, sortOrder]],
        },
        { page, pageSize }
      )
    );

  const employeeAttendanceReportCount =
    await reportService.countTotalAttdanceReport({ ...query });

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        {
          row: employeeAttendanceReportList,
          count: employeeAttendanceReportCount,
        },
        "Employee attendance report fetch successfully"
      )
    );
});

const getEmployeeAttandanceReportById = catchAsync(async (req, res) => {
  const reportId = req.params.id;
  const company_id = req.query.company_id;
  const user_id = req.user.id;

  const employee_attendance_report = await reportService.getOneEmployeeAttendanceReport({
    where: { id: reportId, company_id },
    include: [
      { model: models.users },
      { model: models.machines },
      { model: models.companies },
      { model: models.report_absentees, include: [{ model: models.users }] }
    ]
  });

  if (!employee_attendance_report) {
    throw new ApiError(404, "Employee attendance report not found");
  }

  res.status(200).json(new ApiResponse(200, { employee_attendance_report }, "Employee attendance report fetch successfully"))
})

const updateEmployeeAttandanceReport = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const reportId = req.params.id; // Assuming reportId is the parameter for identifying the report to be updated
  const company_id = req.query.company_id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "employee-attandance-report",
    opration: "update",
    user_id,
    company_id
  })
   
  if(!permission){
    throw new ApiError(403, "You don't have permission to update employee attandance report")
  }

  // Validate the request body
  const ReportsValidation = Joi.object({
    machine_id: Joi.number().integer().positive().allow(null),
    absent_employee_count: Joi.number().integer().positive().allow(null),
    shift: Joi.boolean().optional().valid("day", "night"),
    user_ids: Joi.array().items(Joi.number().integer()).required(), 
    is_confirm : Joi.boolean().allow(null),
    confirmedAt : Joi.date().optional()
  });

  const { value, error } = ReportsValidation.validate(req.body);

  if (error) {
    throw new ApiError(400, error);
  }

  const t = await models.sequelize.transaction();


  let employee_attendance_report = await reportService.getOneEmployeeAttendanceReport({ where: { id: reportId } });

  if (!employee_attendance_report) {
    throw new ApiError(404, "Employee attendance report not found");
  }

  // Update the attendance report with the new values
  employee_attendance_report = await reportService.updateEmployeeAttendanceReport({
    ...value,
    created_by: user_id,
  }, { where: { id: reportId } }, t);

  if(value.is_confirm){
    value.confirmedAt = new Date();
  }

  // Update absent users
  await reportService.deleteAbsentUsers({ where: { attendance_report_id: employee_attendance_report.id } }, t);
  const absent_users = await reportService.createAbsentUsers(value.user_ids.map((user_id) => {
    return {
      user_id,
      attendance_report_id: reportId
    }
  }), t)

  await t.commit();

  res.locals.message = 'Employee attendance report updated successfully';
  res.status(200).json(new ApiResponse(200, { employee_attendance_report: { ...employee_attendance_report.dataValues, absent_users } }, "Employee attendance report updated successfully"));
})

const deleteEmployeeAttandanceReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();
  const report_id = req.params.id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "employee-attandance-report",
    opration: "delete",
    user_id,
    company_id
  })
   
  if(!permission){
    throw new ApiError(403, "You don't have permission to delete employee attandance report")
  }

  const report = await reportService.getOneEmployeeAttendanceReport({ where: { id: report_id } });

  if (!report) {
    throw new ApiError(404, "report not found")
  }
  await reportService.deleteEmployeeAttandanceReport({ where: { id: report_id } }, t)
  await reportService.deleteAbsentUsers({ where: { attendance_report_id: report_id } }, t)
  await t.commit();
  res.locals.message = 'Employee attendance report deleted successfully'
  return res.status(200).json(new ApiResponse(200, { report }, "Employee attendance report deleted successfully"))
})

const createEmployeeAttandanceReport = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "employee-attandance-report",
    opration: "create",
    user_id,
    company_id
  })
   
  if(!permission){
    throw new ApiError(403, "You don't have permission to create employee attandance report")
  }

  const ReportsValidation = Joi.object({
    machine_id: Joi.number().integer().positive().required(),
    absent_employee_count: Joi.number().integer().positive().required(),
    shift: Joi.boolean().optional().valid("day", "night").required(),
    user_ids: Joi.array().items(Joi.number().integer()).required()
  });

  const { value, error } = ReportsValidation.validate(req.body);

  if (error) {
    throw new ApiError(401, error)
  }

  const t = await models.sequelize.transaction();

  const totalOrders = await reportService.countTotalAttdanceReport({
    where: {
      company_id
    }
  })
  const today = new Date();
const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0);
const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);


  let createdAt = {
    [Op.gte]: startOfDay,
    [Op.lte]: endOfDay
  }

  const existReportForToday = await reportService.getOneEmployeeAttendanceReport({
    where: {
      createdAt,
      company_id, 
      machine_id: value.machine_id,
      shift: value.shift
    }
  })

  let employee_attandance_report = null
  if (existReportForToday) {
    employee_attandance_report = await reportService.updateEmployeeAttendanceReport({
      ...value,
      created_by: user_id,
    }, { where: { id: existReportForToday.id } }, t);
    await reportService.deleteAbsentUsers({ where: { attendance_report_id: employee_attandance_report.id } }, t);
  }else{
     employee_attandance_report = await reportService.createEmployeeAttandanceReport({ ...value, created_by: user_id, company_id, report_no: totalOrders + 1 }, t)
  }

  

  const absent_users = await reportService.createAbsentUsers(value.user_ids.map((user_id) => {
    return {
      user_id,
      attendance_report_id: employee_attandance_report.id
    }
  }), t)
  await t.commit();

  res.locals.message = 'Employee attendance report created successfully';
  res.status(201).json(new ApiResponse(201, { employee_attandance_report: { ...employee_attandance_report.dataValues, absent_users } }, "Employee attendance report created successfully"))
})

const getParticularWastageList = catchAsync(async (req, res) => {
  const particularWastageList = await reportService.getParticularWastageList();
  res.status(200).json(new ApiResponse(200, { particularWastageList }, "Particular wastage list fetched successfully"));
})


const createWastageSaleReport = catchAsync(async (req, res) => {
  const company_id = req.query.company_id
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "wastage-report",
    opration: "create",
    user_id: req.user.id,
    company_id,
  });
  if (!permission) {
    throw new ApiError(403, "you dont have permission to create wastage report");
  }
  const wastageSaleReportSchema = Joi.object({
    particular: Joi.string().required(),
    particular_type: Joi.string().required(),
    pis: Joi.number().integer().min(0).required(),
    rate_par_pis: Joi.number().positive().required(),
    total: Joi.number().positive().required(),
    notes: Joi.string().allow('').optional(),
    report_date: Joi.date().optional(),
    // update_cashbook: Joi.boolean().optional()
  });

  const arrayWastageSaleReportSchema = Joi.array().items(wastageSaleReportSchema);

  const { value, error } = arrayWastageSaleReportSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  const t = await models.sequelize.transaction();
  value.update_cashbook = true
  if (value.particular_type == "yarn" && value.particular_type === "beam") {
    //  need to handle diffrance between yarn and beam
  }

  const wastageReport = await reportService.createWastageSaleReport(value.map((val) => { return { ...val, created_by: req.user.id, company_id } }), t);
 
  if(value.update_cashbook){

    const lastCashbookEntry = await models.cashbook_audit.findOne({
      where : {
          company_id
      },
      order : [['createdAt', 'DESC']]
  })

  if(!lastCashbookEntry){
      lastCashbookEntry = {}
      lastCashbookEntry.balance = 0
  }
    
  const amount = value.map((val) => val.total).reduce((acc, value) => acc + Number(value), 0)
    let voucher_no = await getPaymentStatementVoucherNo(company_id)
    await models.cashbook_audit.create({
      is_cost_per_meter: false,
      particular_type: "wastage sale report",
      is_withdraw: false,
      voucher_no,
      voucher_date: wastageReport.createdAt,
      amount, 
      remarks: "wastage sale report",
      is_one_way: false,
      cashbook_entry: true,
      balance : lastCashbookEntry.balance + amount,
      company_id,
      created_by : req.user.id
  })
  }

  await t.commit();
  res.locals.message = 'Wastage report created successfully';
  res.status(201).json(new ApiResponse(201, { wastageReport }, "Wastage report created successfully"));
})

const getWastageSaleReportById = catchAsync(async (req, res) => {
  const wastageReport = await reportService.getOneWastageSaleReport({ where: { id: req.params.id, company_id: req.query.company_id } });
  if (!wastageReport) {
    throw new ApiError(404, "wastage report not found")
  }

  res.status(200).json(new ApiResponse(200, { wastageReport }, "wastage report fetched successfully"));
})

const updateWastageSaleReport = catchAsync(async (req, res) => {
  const { id } = req.params;
  const company_id = req.query.company_id;

  // Check permission
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "wastage-report",
    opration: "update",
    user_id: req.user.id,
    company_id,
  });

  if (!permission) {
    throw new ApiError(403, "You don't have permission to update wastage report");
  }

  // Validate request body
  const wastageSaleReportSchema = Joi.object({
    particular: Joi.string().optional(),
    particular_type: Joi.string().optional(),
    pis: Joi.number().integer().min(0).optional(),
    rate_par_pis: Joi.number().positive().optional(),
    total: Joi.number().positive().optional(),
    notes: Joi.string().allow('').optional(),
    is_confirm: Joi.boolean().optional(),
  });

  const { value, error } = wastageSaleReportSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error.details[0].message);
  }

  const t = await models.sequelize.transaction();

  try {
    // Update wastage report
    const updatedReport = await reportService.updateWastageSaleReport(id, { ...value, updated_by: req.user.id }, t);
    await t.commit();
    res.locals.message = 'Wastage report updated successfully';
    res.status(200).json(new ApiResponse(200, { updatedReport }, "Wastage report updated successfully"));
  } catch (error) {
    await t.rollback();
    throw new ApiError(500, "Internal Server Error");
  }
});


const getWastageSaleReportList = catchAsync(async (req, res) => {
  let { page, pageSize, sortOn, sortOrder, company_id,search ,toDate, fromDate } = req.query

  if (sortOn && sortOrder) {
    sortBy = sortOn
    sortOrder = sortOrder
  } else {
    sortBy = 'id'
    sortOrder = 'ASC'
  }

  let condition = { company_id, deletedAt : null }

  if(search){
    condition[Op.or] = [
      {
        particular : {
          [Op.like]: `%${search}%`,
        },
        notes : {
          [Op.like]: `%${search}%`,
        }
      }
    ]
  }

  if (toDate && fromDate) {
    condition.createdAt = createDateRange(fromDate, toDate)
  }
  let query = {
    where: condition
  }
  let order = [[sortBy, sortOrder]]
  let row = await reportService.getWastageSaleReportList(pagination({ ...query, order }, { page, pageSize }));
  let count = await reportService.countWastageSaleReport(query);

  const total_rate = await reportService.totalWastageSaleReport('rate_par_pis', company_id)
  const grand_total = await reportService.totalWastageSaleReport('total', company_id)

  res.status(200).json(new ApiResponse(200, { row, count, total_rate , grand_total }, "Wastage report list fetched successfully"));
})

const deleteWastageSaleReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();

  const { id } = req.params;
  
  const payload = {
    deletedAt : new Date(),
    deleted_by : req.user.id
  }

  await reportService.updateWastageSaleReport(payload,{
    where : {
      id 
    }
  }, t);
   
  await t.commit();
  res.locals.message = "Wastage report deleted successfully";
  res.status(200).json(new ApiResponse(200, null, "Wastage report deleted successfully"));
})


// denierwise wastage report 
const createDenierwiseWastageReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "denierwise-wastage-report",
    opration: "create",
    user_id,
    company_id
  })
  if (!permission) {
    throw new ApiError(401, "Permission Denied")
  }

  const denierWiseWastageReportSchema = Joi.object({
    report_date: Joi.date().required(),
    machine_id: Joi.number().integer().required(),
    yarn_stock_company_id: Joi.number().integer().required(),
    wastage: Joi.number().required(),
    notes: Joi.string().allow(null),
  });

  const { value, error } = denierWiseWastageReportSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error.details[0].message);
  }

  const yarnCompany = await yarnStockCompanyService.findOneYarnCompany({ where: { id: value.yarn_stock_company_id } })
  if (!yarnCompany) {
    throw new ApiError(404, "yarn company not found")
  }

  const machine = await machineService.findOneMachine({ where: { id: value.machine_id } })
  if (!machine) {
    throw new ApiError(404, "machine not found")
  }

  const denierWastageReport = await reportService.createDenierWastageReport({ ...value, created_by: user_id, company_id }, t)
  await t.commit();
  res.locals.message = "Denierwise wastage report created successfully"
  return res.status(200).json(new ApiResponse(200, { denierWastageReport }, "Denierwise wastage report created successfully"))
})

const getDenierwiseWastageReportList = catchAsync(async (req, res) => {
  let { page, pageSize, sortOn, sortOrder, company_id, fromDate, toDate, search } = req.query
  let condition = { company_id }
  let machineCondtion = {}
  let yarnCompanyCondition = {}
  if (sortOn && sortOrder) {
    sortBy = sortOn
    sortOrder = sortOrder
  } else {
    sortBy = 'id'
    sortOrder = 'ASC'
  }

  if (fromDate && toDate) {
    condition.report_date = createDateRange(fromDate, toDate)
  }

  if (search) {
    machineCondtion.machine_name = {
      [Op.like]: `%${search}%`
    }
    yarnCompanyCondition.yarn_company_name = {
      [Op.like]: `%${search}%`
    }
  }

  let query = {
    where: condition,
    include: [
      {
        model: models.machines,
        where: machineCondtion
      },
      {
        model: models.yarn_stock_company,
        where: yarnCompanyCondition
      }
    ]
  }
  let order = [[sortBy, sortOrder]]
  let row = await reportService.getAllDenierWastageReport(pagination({ ...query, order }, { page, pageSize }), sortBy, sortOrder);
  let count = await reportService.countAllDenierWastageReport(query);

  return res.status(200).json(new ApiResponse(200, { row, count }, "Denierwise wastage report list fetched successfully"));
})

const getDenierwiseWastageReportById = catchAsync(async (req, res) => {
  const reportId = req.params.id
  const company_id = req.query.company_id

  let condition = { id: reportId, company_id }

  const denierWastageReport = await reportService.findDenierWastageReportById({ where: condition, include: [{ model: models.yarn_stock_company }] })

  if (!denierWastageReport) {
    throw new ApiError(404, "Denierwise wastage report not found")
  }
  res.status(200).json(new ApiResponse(200, { denierWastageReport }, "Denierwise wastage report fetched successfully"));
})

const updateDenierwiseWastageReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  const reportId = req.params.id;

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "denierwise-wastage-report",
    opration: "update",
    user_id,
    company_id
  });
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const denierWiseWastageReportSchema = Joi.object({
    report_date: Joi.date().optional().allow(null, ''),
    machine_id: Joi.number().integer().optional().allow(null, ''),
    yarn_stock_company_id: Joi.number().integer().optional().allow(null, ''),
    wastage: Joi.number().optional().allow(null, ''),
    notes: Joi.string().allow(null).optional().allow(null, ''),
    is_confirm : Joi.boolean().optional()
  }).unknown(true);

  const { value, error } = denierWiseWastageReportSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error.details[0].message);
  }

  const yarnCompany = await yarnStockCompanyService.findOneYarnCompany({ where: { id: value.yarn_stock_company_id } });
  if (!yarnCompany) {
    throw new ApiError(404, "Yarn company not found");
  }

  const machine = await machineService.findOneMachine({ where: { id: value.machine_id } });
  if (!machine) {
    throw new ApiError(404, "Machine not found");
  }

  const existingReport = await reportService.findDenierWastageReportById({ where: { id: reportId } });
  if (!existingReport) {
    throw new ApiError(404, "Denier wise wastage report not found");
  }

  const updatedReport = await reportService.updateDenierWastageReport({ ...value, company_id }, { where: { id: reportId } }, t);
  await t.commit();
  res.locals.message = "Denier wise wastage report updated successfully";
  return res.status(200).json(new ApiResponse(200, { updatedReport }, "Denier wise wastage report updated successfully"));
});

const deleteDenierwiseWastageReport = catchAsync(async (req, res) => {
  let reportId = req.params.id
  const t = await models.sequelize.transaction();
  const permission = await permissionController.checkPermissionGranted({
    sub_module: 'denierwise-wastage-report', opration: 'delete', user_id: req.user.id, company_id: req.query.company_id
  })
  if (!permission) {
    throw new ApiError(401, "Permission Denied")
  }

  const existReport = await reportService.findDenierWastageReportById({ where: { id: reportId } })

  if (!existReport) {
    throw new ApiError(404, "Denier wise wastage report not found")
  }
  await reportService.deleteDenierWastageReport({ where: { id: reportId } }, t)
  await t.commit()
  res.locals.message = "Denier wise wastage report deleted successfully"
  return res.status(200).json(new ApiResponse(200, null, "Denier wise wastage report deleted successfully"))
})


const createWastageReportTask = catchAsync(async (req, res) => {

  const t = await models.sequelize.transaction()
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "wastage-report-task",
    opration: "create",
    user_id,
    company_id
  })
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }
  const taskSchema = Joi.object({
    user_id: Joi.number().integer().min(1).required(),
    machine_type: Joi.string().required(),
    floor: Joi.string().required(),
    notes: Joi.string().required(),
    is_every_day_task: Joi.boolean().required(),
    machine_id: Joi.number().integer().required(),
    machine_name: Joi.string().required(),
    machine_from: Joi.number().integer().required(),
    machine_to: Joi.number().integer().required(),
    task_days: Joi.array().items(Joi.number().min(0).max(6)).optional(),
    everyday: Joi.boolean().optional(),
    assign_time: Joi.string().required(),
    comment: Joi.string().optional(null),
    wastage: Joi.number().precision(2).optional(),
    wastage_percent: Joi.number().precision(2).optional()
  })

  let { value, error } = taskSchema.validate(req.body)

  if (error) {
    throw new ApiError(400, error)
  }

  if (value.user_id == req.user.id) {
    throw new ApiError(400, "Can't assign task to self")
  }

  if (value.user_id == 1) {
    throw new ApiError(400, "Can't assign task to admin")
  }

  if (value.everyday) {
    value.is_every_day_task = true
    value.monday = true
    value.tuesday = true
    value.wednesday = true
    value.thursday = true
    value.friday = true
    value.saturday = true
    value.sunday = true
  }

  value = {
    ...value,
    sunday: value.task_days.includes(0),
    monday: value.task_days.includes(1),
    tuesday: value.task_days.includes(2),
    wednesday: value.task_days.includes(3),
    thursday: value.task_days.includes(4),
    friday: value.task_days.includes(5),
    saturday: value.task_days.includes(6)
  };

  const user = await userService.findOneUser({ where: { id: value.user_id, role_id: user_role_id["supervisor"] } })

  if (!user) {
    throw new ApiError(400, "Supervisor not found")
  }

  const task = await reportService.createWastageTaskReport({ ...value, created_by: user_id, company_id }, t)
  const today = new Date().toLocaleString('en-us', { weekday: 'long' }).toLowerCase();
  if(value.everyday || value[today]){
    await models.wastage_task_log.create({ task_id : task.id , status : 'pending'})
  }

  await t.commit()

  res.locals.message = "Wastage report task created successfully"
  return res.status(200).json(new ApiResponse(200, { task }, "Wastage report task created successfully"));
})

const getWastageReportTasks = catchAsync(async (req, res) => {
  let { user_id, page, pageSize, search, company_id, fromDate, toDate, status, sortOn, sortOrder } = req.query

  let condition = {
    company_id
  }

  if (user_id) {
    condition.user_id = user_id
  }

  if (status) {
    condition.status = status
  }

  if (sortOn && sortOrder) {
    sortOn = sortOn
    sortOrder = sortOrder
  } else {
    sortOn = "id"
    sortOrder = "DESC"
  }

  if (fromDate && toDate) {
    condition.assign_time = createDateRange(fromDate, toDate)
  }

  if (search) {

    condition = {
      ...condition,
      [Op.or]: [
        {
          machine_name: {
            [Op.like]: `%${search}%`
          }
        },
        {
          floor: {
            [Op.like]: `%${search}%`
          }
        },
        {
          notes: {
            [Op.like]: `%${search}%`
          }
        },
        {
          status: {
            [Op.like]: `%${search}%`
          }
        },
        {
          comment: {
            [Op.like]: `%${search}%`
          }
        }
      ]
    };
  }

  let order = [[sortOn, sortOrder]]

  const query = {
    where: condition,
    include: [
      {
        model: models.users,
        required: true,
      },
      {
        model : models.wastage_task_log,
        order : [['createdAt', 'DESC']],
        limit : 1
      }
    ],
    distinct: true
  }
  const rows = await reportService.getWastageTaskReportList(pagination({...query, order}, { page, pageSize }))
  const count = await reportService.countWastageTaskReport(query)

  return res.status(200).json(new ApiResponse(200, { rows, count }, "Wastage report found successfully"));
})

const getWastageReportTaskById = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const reportId = req.params.id

  const report = await reportService.getOneWastageTaskReport({
    where: { id: reportId, company_id }, include: [
      {
        model: models.users,
        required: true,
      }
    ]
  })

  if (!report) {
    throw new ApiError(404, "Wastage report not found")
  }

  res.status(200).json(new ApiResponse(200, { report }, "Wastage report found successfully"));
})

const updateWastageReportTask = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction()
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "wastage-report-task",
    opration: "update",
    user_id,
    company_id
  })
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }
  const taskSchema = Joi.object({
    // user_id: Joi.number().integer().min(1).required(),
    assign_time: Joi.date().optional(),
    machine_type: Joi.string().optional(),
    floor: Joi.string().optional(),
    notes: Joi.string().optional(),
    is_every_day_task: Joi.boolean().optional(),
    machine_id: Joi.number().integer().optional(),
    machine_name: Joi.string().optional(),
    machine_from: Joi.number().integer().optional(),
    machine_to: Joi.number().integer().optional(),
    task_days: Joi.array().items(Joi.number().min(0).max(6)).optional(),
    everyday: Joi.boolean().optional(),
    comment: Joi.string().optional(null),
    wastage: Joi.number().precision(2).optional(),
    wastage_percent: Joi.number().precision(2).optional(),
    status: Joi.string().optional().valid("pending", "in_progress", "completed"),
    log_id : Joi.number().integer().optional().allow(null),
  })

  let { value, error } = taskSchema.validate(req.body)

  if (error) {
    throw new ApiError(400, error)
  }

  if (value.everyday) {
    value.is_every_day_task = true
    value.monday = true
    value.tuesday = true
    value.wednesday = true
    value.thursday = true
    value.friday = true
    value.saturday = true
    value.sunday = true
  }

  if (value.task_days) {
    value = {
      ...value,
      sunday: value.task_days.includes(0),
      monday: value.task_days.includes(1),
      tuesday: value.task_days.includes(2),
      wednesday: value.task_days.includes(3),
      thursday: value.task_days.includes(4),
      friday: value.task_days.includes(5),
      saturday: value.task_days.includes(6)
    };
  }

  const task = await reportService.updateWastageTaskReport({ ...value }, { where: { id: req.params.id } }, t)

  if(value.status && value.log_id){
    await models.wastage_task_log.update({status : value.status}, {where : {task_id : req.params.id , id : value.log_id}})
  }

  const today = new Date().toLocaleString('en-us', { weekday: 'long' }).toLowerCase();
  if(value.everyday || value[today]){
    await models.wastage_task_log.create({ task_id : req.params.id , status : 'pending'})
  }

  await t.commit()

  res.locals.message = "Wastage report task updated successfully"
  return res.status(200).json(new ApiResponse(200, { task }, "Wastage report task updated successfully"))
})

const deleteWastageReportTask = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction()
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "wastage-report-task",
    opration: "delete",
    user_id,
    company_id
  })
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const task = await reportService.deleteWastageReportTask({ where: { id: req.params.id } }, t)

  await t.commit()
  res.locals.message = "Wastage report task deleted successfully"
  return res.status(200).json(new ApiResponse(200, { task }, "Wastage report task deleted successfully"))
})

// Daily TFO Report
const createDailyTfoReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction()
  const user_id = req.user.id
  const company_id = req.query.company_id
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "daily_tfo_report",
    opration: "create",
    user_id,
    company_id
  })

  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const  reprotSchema = Joi.object({
    machine_name: Joi.string().required(),
    machine_no: Joi.number().integer().required(),
    motor_type: Joi.string().valid('up', 'down').required(),
    yarn_stock_company_id: Joi.number().integer().required(),
    total_cops: Joi.number().integer().required(),
    per_cops_weight: Joi.number().required(),
    total_cops_weight: Joi.number().required(),
    yarn_type: Joi.string().valid('s', 'z').required(),
    load_date: Joi.date().required(),
    task_description: Joi.string().required(),
    tpm: Joi.number().integer().required(),
  }) 

  let { value, error } = reprotSchema.validate(req.body)
  
  if (error) {
    throw new ApiError(400, error)
  }

  if(value.yarn_stock_company_id) {
    const yarnStockCompany = await yarnStockCompanyService.findOneYarnCompany({
      where: {
        id: value.yarn_stock_company_id,
        company_id
      }
    })

    if(!yarnStockCompany) {
      throw new ApiError(404, "Yarn stock company not found")
    }
  }

  const task = await reportService.createDailyTfoReport({ ...value, created_by: user_id, company_id }, t)
  await t.commit()
  res.locals.message = "Daily TFO report created successfully"
  return res.status(200).json(new ApiResponse(200, { task }, "Daily TFO report created successfully"))
})

const getDailyTfoReportById = catchAsync(async (req, res) => {
   const user_id = req.user.id
   const company_id = req.query.company_id
   const task = await reportService.getDailyTfoReportById({ where: { id: req.params.id, company_id }, include: [{ model: models.yarn_stock_company }] })
   res.status(200).json(new ApiResponse(200, { task }, "Daily TFO report found successfully"))
})

const getDailyTfoReportList = catchAsync(async (req, res) => {
   let {page,pageSize,sortOn, sortOrder, yarn_stock_company_id, from, to , tfo_no } = req.query

   const user_id = req.user.id
   const company_id = req.query.company_id

   let condition =  req.condition

   if(yarn_stock_company_id) {
     condition.yarn_stock_company_id = yarn_stock_company_id
   }

   if(from && to) {
     condition.load_date = createDateRange(from, to)
   }

   if(tfo_no) {
     condition.tfo_no = tfo_no
   }

   sortOn = sortOn || "id"
   sortOrder = sortOrder || "DESC"

   let order = [[sortOn, sortOrder]]

   let query = {
      where: condition,
      include: [{ model: models.yarn_stock_company }]
   }

   let rows = await reportService.getDailyTfoReportList(pagination({...query, order}, {page, pageSize}))
   let count = await reportService.countDailyTfoReport(query)

   res.status(200).json(new ApiResponse(200, { rows, count }, "Daily TFO report found successfully"))
})

const updateDailyTfoReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "daily_tfo_report",
    opration: "update",
    user_id,
    company_id
  });
  
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const reportSchema = Joi.object({
    machine_name: Joi.string().optional(),
    machine_no: Joi.number().integer().optional(),
    motor_type: Joi.string().valid('up', 'down').optional(),
    yarn_stock_company_id: Joi.number().integer().optional(),
    total_cops: Joi.number().integer().optional(),
    per_cops_weight: Joi.number().optional(),
    total_cops_weight: Joi.number().optional(),
    yarn_type: Joi.string().valid('s', 'z').optional(),
    load_date: Joi.date().optional(),
    task_description: Joi.string().optional(),
    tpm: Joi.number().integer().optional(),
  });

  let { value, error } = reportSchema.validate(req.body);
  
  if (error) {
    throw new ApiError(400, error);
  }

  const taskId = req.params.id; // Assuming taskId is provided in the request params

  const existingTask = await reportService.getDailyTfoReportById({where : {id : taskId}});

  if (!existingTask) {
    throw new ApiError(404, "Task not found");
  }
   
  if(value.yarn_stock_company_id) {
    const yarnStockCompany = await yarnStockCompanyService.findOneYarnCompany({
      where: {
        id: value.yarn_stock_company_id,
        company_id
      }
    })

    if(!yarnStockCompany) {
      throw new ApiError(404, "Yarn stock company not found")
    }
  }

  const updatedTask = await reportService.updateDailyTfoReport({...value },{where : {id : taskId}}, t);

  await t.commit();

  res.locals.message = "Daily TFO report updated successfully";
  return res.status(200).json(new ApiResponse(200, { task: updatedTask }, "Daily TFO report updated successfully"));
})

const deleteDailyTfoReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "daily_tfo_report",
    opration: "delete",
    user_id,
    company_id
  });
  
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const taskId = req.params.id; // Assuming taskId is provided in the request params

  const existingTask = await reportService.getDailyTfoReportById({where : {id : taskId}});
   
  if (!existingTask) {
    throw new ApiError(404, "Task not found");
  }

  const deletedTask = await reportService.deleteDailyTfoReport({where : {id : taskId}}, t);

  await t.commit();

  res.locals.message = "Daily TFO report deleted successfully";
  return res.status(200).json(new ApiResponse(200, { task: deletedTask }, "Daily TFO report deleted successfully"));
})

// winding Sale Report
const createWindingReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction()
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "winding-report",
    opration: "create",
    user_id,
    company_id
  })
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const  reprotSchema = Joi.object({
  report_date: Joi.date().required(),
  yarn_stock_company_id: Joi.number().integer().required(),
  cartoon_open: Joi.number().integer().required(),
  cops: Joi.number().integer().required(),
  weight: Joi.number().precision(4).required(), 
  total_weight: Joi.number().precision(4).required(), 
  })

  let { value, error } = reprotSchema.validate(req.body)

  if (error) {
    throw new ApiError(400, error)
  }

  if(value.yarn_stock_company_id) {
    const yarnStockCompany = await yarnStockCompanyService.findOneYarnCompany({
      where: {
        id: value.yarn_stock_company_id,
        company_id
      }
    })
    
    if(!yarnStockCompany) {
      throw new ApiError(404, "Yarn stock company not found")
    }
  }

  const task = await reportService.createWindingReport({ ...value, created_by: user_id, company_id }, t)
  await t.commit()
  res.locals.message = "winding report created successfully"
  return res.status(200).json(new ApiResponse(200, { task }, "winding report created successfully"))
})

const getWindingReportById = catchAsync(async (req, res) => {
   const user_id = req.user.id
   const company_id = req.query.company_id
   const task = await reportService.getWindingReportById({ where: { id: req.params.id, company_id }, include: [{ model: models.yarn_stock_company }] })
   res.status(200).json(new ApiResponse(200, { task }, "winding report found successfully"))
})

const getWindingReportList = catchAsync(async (req, res) => {
   let {page,pageSize, yarn_stock_company_id, fromDate, toDate, sortOn, sortOrder } = req.query
   const user_id = req.user.id
   const company_id = req.query.company_id

   let condition =  req.condition

   if(yarn_stock_company_id) {
    condition.yarn_stock_company_id = yarn_stock_company_id
   }
   if(fromDate && toDate) {
    condition.report_date = createDateRange(fromDate, toDate)
   }

   if(sortOn && sortOrder){
    sortOn = sortOn
    sortOrder = sortOrder
   }else{
    sortOn = "id"
    sortOrder = "DESC"
   }

   let order = [[sortOn, sortOrder]]
   let query = {
    where: condition,
    include: [{ model: models.yarn_stock_company }]
   }

   const row = await reportService.getWindingReportList(pagination({...query, order}, {page, pageSize}))
   const count = await reportService.countWindingReport(query)
    
   let total_cops =  await reportService.getSumOfWindingReport('cops', company_id)
   let total_weight = await reportService.getSumOfWindingReport('total_weight',company_id)
   res.status(200).json(new ApiResponse(200, { row, count, total_cops,total_weight  }, "Winding report found successfully"))
})

const updateWindingReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction()
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "winding-report",
    opration: "update",
    user_id,
    company_id
  })
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const  reprotSchema = Joi.object({
  report_date: Joi.date().optional(),
  yarn_stock_company_id: Joi.number().integer().optional(),
  cartoon_open: Joi.number().integer().optional(),
  cops: Joi.number().integer().optional(),
  weight: Joi.number().precision(4).optional(), 
  total_weight: Joi.number().precision(4).optional(), 
  })

  let { value, error } = reprotSchema.validate(req.body)

  if (error) {
    throw new ApiError(400, error)
  }

  if(value.yarn_stock_company_id) {
    const yarnStockCompany = await yarnStockCompanyService.findOneYarnCompany({
      where: {
        id: value.yarn_stock_company_id,
        company_id
      }
    })
    
    if(!yarnStockCompany) {
      throw new ApiError(404, "Yarn stock company not found")
    }
  }

  const task = await reportService.updateWindingReport({ ...value},{ where: { id: req.params.id, company_id }}, t)
  await t.commit()
  res.locals.message = "winding report updated successfully"
  return res.status(200).json(new ApiResponse(200, { task }, "winding report updated successfully"))
})

const deleteWindingReport = catchAsync(async (req, res) => {
   const t = await models.sequelize.transaction()
   const user_id = req.user.id
   const company_id = req.query.company_id
   const permission = await permissionController.checkPermissionGranted({
     sub_module: "winding-report",
     opration: "delete",
     user_id,
     company_id
   })
   if (!permission) {
     throw new ApiError(401, "Permission Denied");
   }

   const task = await reportService.deleteWindingReport({ where: { id: req.params.id, company_id }}, t)
   await t.commit()
   res.locals.message = "winding report deleted successfully"
   return res.status(200).json(new ApiResponse(200, { task }, "winding report deleted successfully"))
})

// roll stock report 
const createRollStockReport = catchAsync(async (req, res) => {
   const t = await models.sequelize.transaction()
   const user_id = req.user.id
   const company_id = req.query.company_id

   const permission = await permissionController.checkPermissionGranted({
     sub_module: "roll-stock-report",
     opration: "create",
     user_id,
     company_id
   })
   if (!permission) {
     throw new ApiError(401, "Permission Denied");
   }

   const reprotSchema = Joi.object({
    report_date: Joi.date().required(),
    yarn_stock_company_id: Joi.number().integer().required(),
    yarn_type: Joi.string().valid('s', 'z').required(),
    roll_stock: Joi.number().integer().required(),
    weight_stock: Joi.number().precision(4).required(),
   })

   let { value, error } = reprotSchema.validate(req.body)
   if (error) {
     throw new ApiError(400, error)
   }

   if(value.yarn_stock_company_id) {
     const yarnStockCompany = await yarnStockCompanyService.findOneYarnCompany({
       where: {
         id: value.yarn_stock_company_id,
         company_id
       }
     })
      
     if(!yarnStockCompany) {
       throw new ApiError(404, "Yarn stock company not found")
     }
   }

   const task = await reportService.createRollStockReport({ ...value, created_by: user_id, company_id }, t)
   await t.commit()
   res.locals.message = "Roll stock report created successfully"
   return res.status(200).json(new ApiResponse(200, { task }, "Roll stock report created successfully"))
})

const getRollStockReportList = catchAsync(async (req, res) => {
  let { page , pageSize , search, sortOn , sortOrder, yarn_stock_company_id} = req.query
  const user_id = req.user.id
  let condition =  req.condition
  let stockCompanyConditon = {}
  if(sortOn && sortOrder) {
    sortOn = sortOn
    sortOrder = sortOrder
  }else{
    sortOn = 'id'
    sortOrder = 'DESC'
  }

  if(yarn_stock_company_id){
    condition.yarn_stock_company_id = yarn_stock_company_id
  }

  
  if(search){
    const stockCompany = await yarnStockCompanyService.getAllYarnCompanyBysearch(search)

    condition[Op.or] = [
      {
        report_date : {
          [Op.like]: `%${search}%`
        }
      },
      {
        yarn_type : {
          [Op.like]: `%${search}%`
        }
      },
      {
        roll_stock : {
          [Op.like]: `%${search}%`
        }
      },
      {
        weight_stock : {
          [Op.like]: `%${search}%`
        }
      },
      {
        yarn_stock_company_id : {
          [Op.in]: stockCompany
        }
      }
    ]
  }
  let order = [[sortOn, sortOrder]]

  let query = { where: condition, include: [{ model: models.yarn_stock_company , where : stockCompanyConditon }] }
  const rows = await reportService.rollStockReportList(pagination({ ...query, order }, { page, pageSize }));
  const count = await reportService.countRollStockReport(query);
   
  const total_roll_stock = await reportService.sumTotalRollStockReport('roll_stock');
  const total_weight_stock =  await reportService.sumTotalRollStockReport('weight_stock');
  res.status(200).json(new ApiResponse(200, { rows, count,total_roll_stock,total_weight_stock }, "Roll stock report list fetch successfully"))
})


// assign roll reports
const createAssignRollReports = catchAsync(async (req, res) => {
   const t = await models.sequelize.transaction()
   const user_id = req.user.id
   const company_id = req.query.company_id

   const permission = await permissionController.checkPermissionGranted({
     sub_module: "assign-roll-report",
     opration: "create",
     user_id,
     company_id
   })
   if (!permission) {
     throw new ApiError(401, "Permission Denied");
   }

   const reportSchema = Joi.object({
    type: Joi.string().required(),
    user_id: Joi.string().required(),
    tpm: Joi.string().valid('s', 'z', 'zero').required(),
    yarn_stock_company_id: Joi.number().integer().required(),
    rolls: Joi.number().integer().required(),
    weight: Joi.number().precision(4).required(),
    notes: Joi.string().allow(null).optional(),
});

  const reportsArraySchema = Joi.array().items(reportSchema);

   let { value, error } = reportsArraySchema.validate(req.body)
   if (error) {
     throw new ApiError(400, error)
   }

   for (const report of value) {
    if(report.yarn_stock_company_id) {
      const yarnStockCompany = await yarnStockCompanyService.findOneYarnCompany({
        where: {
          id: report.yarn_stock_company_id,
          company_id
        }
      });
      
      if(!yarnStockCompany) {
        throw new ApiError(404, "Yarn stock company not found");
      }
      report.company_id = company_id
      report.created_by = user_id
    }
  }

   
   const report = await reportService.createAssignRollReports(value.map(item => ({ ...item, created_by: user_id, company_id })), t)

   res.locals.message = "Assign roll report created successfully"
   await t.commit()
   return res.status(200).json(new ApiResponse(200, { report }, "Assign roll report created successfully"))
})

const getAssignRollReportsById = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const report = await reportService.getAssignRollReportsById({where: { id: req.params.id, company_id }, include: [{ model: models.yarn_stock_company }, { model: models.users, as: "employee" }]});
  if (!report) {
    throw new ApiError(404, "Assign roll report not found");
  }
  res.status(200).json(new ApiResponse(200, { report }, "Assign roll report fetch successfully"))  
})

const updateAssignRollReports = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction()
   const user_id = req.user.id
   const company_id = req.query.company_id

   const permission = await permissionController.checkPermissionGranted({
     sub_module: "assign-roll-report",
     opration: "update",
     user_id,
     company_id
   })
   if (!permission) {
     throw new ApiError(401, "Permission Denied");
   }

   const reprotSchema = Joi.object({
    type: Joi.string().optional(),
    user_id: Joi.string().optional(),
    tpm: Joi.string().valid('s', 'z', 'zero').optional(),
    yarn_stock_company_id: Joi.number().integer().optional(),
    rolls: Joi.number().integer().optional(),
    weight: Joi.number().precision(4).optional(),
    notes: Joi.string().allow(null).optional(),
   })

   let { value, error } = reprotSchema.validate(req.body)
   if (error) {
     throw new ApiError(400, error)
   }

   if(value.yarn_stock_company_id) {
     const yarnStockCompany = await yarnStockCompanyService.findOneYarnCompany({
       where: {
         id: value.yarn_stock_company_id,
         company_id
       }
     })
      
     if(!yarnStockCompany) {
       throw new ApiError(404, "Yarn stock company not found")
     }
   }

   const report = await reportService.updateAssignRollReports({ ...value },{where: { id: req.params.id }}, t)

   res.locals.message = "Assign roll report update successfully"
   await t.commit()
   return res.status(200).json(new ApiResponse(200, { report }, "Assign roll report update successfully"))
})

const deleteAssignRollReports = catchAsync(async (req, res) => {
   const t = await models.sequelize.transaction()
   const user_id = req.user.id
   const company_id = req.query.company_id
   
   const permission = await permissionController.checkPermissionGranted({
     sub_module: "assign-roll-report",
     opration: "delete",
     user_id,
     company_id
   })

   if (!permission) {
     throw new ApiError(401, "Permission Denied");
   }

   const report = await reportService.deleteAssignRollReports({where : { id: req.params.id }}, t)
   res.locals.message = "Assign roll report deleted successfully"
   await t.commit()
   return res.status(200).json(new ApiResponse(200, { report }, "Assign roll report deleted successfully"))
})

const getAssignRollReportsList = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    let { page, pageSize, search , sortOn , sortOrder, yarn_stock_company_id } = req.query

    let condition =  req.condition
    
    if(yarn_stock_company_id) {
      condition.yarn_stock_company_id = yarn_stock_company_id
    }

    if(search) {
      condition[Op.or] = {
        type: {
          [Op.like]: `%${search}%`,
        },
      }
    }

    if(sortOn && sortOrder) {
      sortOn = sortOn
      sortOrder = sortOrder
    }else{
      sortOn = "id"
      sortOrder = "DESC"
    }

    const query = {
      where : condition,
      include: [{ model: models.yarn_stock_company }, { model: models.users , as : "employee" }],
    }
    const order = [[sortOn, sortOrder]]
    const rows = await reportService.getAssignRollReportsList(pagination({...query, order}, {page, pageSize}))
    const count = await reportService.countAssignRollReports(condition)
    const total_rolls = await reportService.sumAssignRollReports('rolls',{where : condition})
    const total_weight = await reportService.sumAssignRollReports('weight',{where : condition})

    res.status(200).json(new ApiResponse(200, { rows, count,total_rolls,total_weight }, "Assign roll report fetch successfully"))
})

const createCheckTakaReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction()
   const user_id = req.user.id
   const company_id = req.query.company_id
   const permission = await permissionController.checkPermissionGranted({
     sub_module: "check-taka-report",
     opration: "create",
     user_id,
     company_id
   })

   if (!permission) {
     throw new ApiError(401, "Permission Denied");
   }

   const reprotSchema = Joi.object({
    report_date: Joi.date().required(),
    employee_id: Joi.number().integer().positive().required(),
    employee_name: Joi.string().required(),
    machine_name: Joi.string().optional(),
    machine_no: Joi.string().required(),
    quality_id: Joi.number().integer().positive().required(),
    taka_no: Joi.string().optional(),
    problem: Joi.string().optional(),
    fault: Joi.string().optional(),
   })

   let { value, error } = reprotSchema.validate(req.body)

   if (error) {
     throw new ApiError(400, error)
   }

   if(value.employee_id) {
     const employee = await userService.findOneUser({ where: { id: value.employee_id, company_id } })
     if(!employee) {
       throw new ApiError(404, "Employee not found")
     }
     value.employee_name = `${employee.first_name} ${employee.last_name} `
   }

   if(value.quality_id) {
     const quality = await qualityMasterService.findOneInhouseQuality({ where: { id: value.quality_id, company_id } })
     if(!quality) {
       throw new ApiError(404, "Quality not found")
     }
   }
    
   const report = await reportService.createCheckTakaReport([{ ...value, company_id, created_by: user_id }], t)
   await t.commit()
   res.locals.message = "Check taka report created successfully"
   return res.status(200).json(new ApiResponse(200,  report[0] , "Check taka report created successfully"))
})

const getCheckTakaReportById = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    const condition = { company_id, id: req.params.id }
    const report = await reportService.getCheckTakaReportById({ where: condition, include: [{ model: models.inhouse_quality }, { model: models.users , as : "employee" }] })
    res.status(200).json(new ApiResponse(200, { report }, "Check taka report fetch successfully"))
})

const getCheckTakaReportList = catchAsync(async (req, res) => {
   let {page , pageSize , sortOn , sortOrder ,toDate,fromDate , search} = req.query

   const company_id = req.query.company_id

   const condition = { company_id, is_solved : false  }
   const qualityCondition = {}

   if(toDate &&fromDate) {
     condition.createdAt = createDateRange(fromDate, toDate)
   }

   if(search) {
     condition[Op.or] = [{
      employee_name : {
         [Op.like]: `%${search}%`,
       },
     },
     {
      machine_name : {
         [Op.like]: `%${search}%`,
       },
     },
     {
      machine_no : {
         [Op.like]: `%${search}%`,
       },
     },
     {
      taka_no : {
         [Op.like]: `%${search}%`,
       },
     },
     {
      problem : {
         [Op.like]: `%${search}%`,
       },
     },
     {
      fault : {
         [Op.like]: `%${search}%`,
       },
     }
    ]

    qualityCondition[Op.or] = [{
      quality_name : {
         [Op.like]: `%${search}%`,
       },
      quality_weight : {
         [Op.like]: `%${search}%`,
      }
    }]
   }

   sortOn = sortOn ? sortOn : "id"
   sortOrder = sortOrder ? sortOrder : "DESC"

   let order = [[sortOn, sortOrder]]

   const query = {
     where : condition,
     include : [
       {
         model : models.inhouse_quality,
         where : qualityCondition
       },
       {
         model : models.users,
         as : "employee"
       }
     ],
   }

   const row = await reportService.getCheckTakaReportList(pagination({ ...query, order} ,{ page, pageSize }))
   const count = await reportService.countCheckTakaReport(query)

   res.status(200).json(new ApiResponse(200, {rows : row, count}, "Check taka report list fetch successfully"))
})

const updateCheckTakaReport = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction()
  const user_id = req.user.id
  const company_id = req.query.company_id
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "check-taka-report",
    opration: "update",
    user_id,
    company_id
  })

  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const reprotSchema = Joi.object({
   report_date : Joi.date().optional(), 
   employee_id: Joi.number().integer().positive().optional(),
   employee_name: Joi.string().optional(),
   machine_name: Joi.string().optional(),
   machine_no: Joi.string().optional(),
   quality_id: Joi.number().integer().positive().optional(),
   taka_no: Joi.string().optional(),
   problem: Joi.string().optional(),
   fault: Joi.string().optional(),
   is_solved: Joi.boolean().optional(),
   solved_notes : Joi.string().optional(),
   is_confirm : Joi.boolean().optional()
  })

  let { value, error } = reprotSchema.validate(req.body)

  if (error) {
    throw new ApiError(400, error)
  }

  if(value.employee_id) {
    const employee = await userService.findOneUser({ where: { id: value.employee_id, company_id } })
    if(!employee) {
      throw new ApiError(404, "Employee not found")
    }
    value.employee_name = `${employee.first_name} ${employee.last_name} `
  }

  if(value.quality_id) {
    const quality = await qualityMasterService.findOneInhouseQuality({ where: { id: value.quality_id, company_id } })
    if(!quality) {
      throw new ApiError(404, "Quality not found")
    }
  }

  if(value.is_solved) {
      value.solvedAt = new Date()
  }
   
  const report = await reportService.updateCheckTakaReport({ ...value },{ where: { id: req.params.id }}, t)
  await t.commit()
  res.locals.message = "Check taka report updated successfully"
  return res.status(200).json(new ApiResponse(200, { report }, "Check taka report updated successfully"))
})

const deleteCheckTakaReport = catchAsync(async (req, res) => {
   const t = await models.sequelize.transaction()
   const user_id = req.user.id
   const company_id = req.query.company_id
   const permission = await permissionController.checkPermissionGranted({
     sub_module: "check-taka-report",
     opration: "delete",
     user_id,
     company_id
   })

   if (!permission) {
     throw new ApiError(401, "Permission Denied");
   }

   const report = await reportService.deleteCheckTakaReport({ where: { id: req.params.id }}, t)
   await t.commit()
   res.locals.message = "Check taka report deleted successfully"
   return res.status(200).json(new ApiResponse(200, { report }, "Check taka report deleted successfully"))
})

const createBeamStock = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction()
  const user_id = req.user.id
  const company_id = req.query.company_id
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "beam-stock-report",
    opration: "create",
    user_id,
    company_id
  })
  
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  // const reprotSchema
  const nonPasarelaBeamSchema = Joi.object({
    machine_name: Joi.string().required(),
    quality_id: Joi.number().integer().required(),
    warper_user_id: Joi.number().integer().required(),
    beam_type: Joi.string().required().valid('non pasarela (primary)'),
    quality_group: Joi.string().required().valid('inhouse(gray)', 'job'),
    peak : Joi.number().optional().allow(null),
    read : Joi.number().optional().allow(null),
  }).unknown(true);
   
  const nonPasarelaBeamDetailSchema = Joi.object({
    beam_no: Joi.string().required(),
    ends_or_tars: Joi.number().required(),
    meters: Joi.number().required(),
    pano: Joi.number().required(),
    taka: Joi.number().optional().allow(null),
    last_beam_no: Joi.string().allow(null),
    createdAt : Joi.string().required(),
  });

  const nonPasarelaBeamDetailsArraySchema = Joi.array().items(nonPasarelaBeamDetailSchema);
  
  const { error : detailError  } = nonPasarelaBeamSchema.validate(req.body)
  const { error } = nonPasarelaBeamDetailsArraySchema.validate(req.body.beam_details)
  if (detailError || error) {
    throw new ApiError(400, error || detailError)
  }
   const value = req.body
  if(value.quality_id) {
    const quality = await qualityMasterService.findOneInhouseQuality({ where: { id: value.quality_id, company_id } })
    if(!quality) {
      throw new ApiError(404, "Quality not found")
    }
  }

  if(req.body.beam_details) {
    const countIfduplicate = await models.non_pasarela_beams.count({
      where: {
        company_id,
        machine_name : value.machine_name
      },
      include : [{
        model : models.non_pasarela_beam_details,
        where : {
          beam_no : {[Op.in] : req.body.beam_details.map(x => x.beam_no)}
        }
      }]
    })

    if(countIfduplicate){
      throw new ApiError(400, `Duplicate beam no found in ${value.machine_name}`)
    }
  }

  if(value.employee_id) {
    const employee = await userService.findOneUser({ where: { id: value.employee_id, company_id } })
    if(!employee) {
      throw new ApiError(404, "Employee not found")
    }
  }

  const report = await reportService.createNonPasarelaBeamStock({ ...value, created_by : user_id, company_id }, t)
  
  const beamDetails = req.body.beam_details
  for(let beam of beamDetails) {
    const bema_detail = await models.non_pasarela_beam_details.create({ ...beam, non_pasarela_beam_id: report.id,created_by : user_id, company_id, is_pasarela : false, warper_user_id : value.warper_user_id }, { transaction: t })
    await reportService.createBeamLoad({
      machine_name : report.machine_name,
      quality_id : report.quality_id,
      non_pasarela_beam_id : bema_detail.id,
      peak : value.peak,
      read : value.pano,
      created_by : user_id,
      company_id : company_id,
      warper_user_id : value.warper_user_id,
      primary_warper_id : value.employee_id,
      status : "non-pasarela",
      is_job : value.quality_group === "job",
      warping_date : beam.createdAt
    },t)
  }
  await t.commit()
  res.locals.message = "Beam stock report created successfully"
  return res.status(200).json(new ApiResponse(200, { report }, "Beam stock report created successfully"))
})

const getLastBeam = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const type = req.query.type
  const lastBeam = await reportService.getLastNonPasarelaBeamNo({ quality_group : type, company_id })
  return res.status(200).json(new ApiResponse(200,  lastBeam[0].beam_no , "Last beam loaded successfully"))
})

const loadBeam = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "beam-load",
    opration: "create",
    user_id,
    company_id
  })
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }


  const Joi = require('joi');

  const loadedBeamsSchema = Joi.object({
    loaded_beam_id : Joi.number().integer().positive().optional().required(null),
    machine_name: Joi.string().optional().allow(null),
    beam_type: Joi.string().optional().allow(null).valid('primary', 'primary(advance)', 'primary(pissing)'),
    pissing_user_id : Joi.number().integer().positive().optional().allow(null),
    machine_no: Joi.string().optional().allow(null),
    quality_id: Joi.number().integer().positive().optional().allow(null),
    pbn_id: Joi.number().integer().positive().optional().allow(null),
    jbn_id: Joi.number().integer().positive().optional().allow(null),
    non_pasarela_beam_id: Joi.number().integer().positive().optional().allow(null),
    load_date: Joi.date().optional().allow(null),
    remark: Joi.string().optional().allow(null),
    pending_meter : Joi.number().optional().allow(null),
    peak : Joi.number().optional().allow(null),   // from inhouse weft detail
    read : Joi.number().optional().allow(null),   // from inhouse quality weft detail
  });
  const {error, value} = loadedBeamsSchema.validate(req.body)
  if (error) {
    throw new ApiError(400, error)
  }  
  const existingBeamLoad = await reportService.findOneBeamLoad({
    where: { machine_no: value.machine_no, machine_name : value.machine_name,company_id, status : {
      [Op.in] : ["running", "primary(advance)"]
    } }
  })

  if(existingBeamLoad) {
    throw new ApiError(400, "Beam already loaded")
  }

  if(!value.pending_meter){
    if(value.pbn_id){
      const beamDetail = await models.recieve_size_beam_details.findOne({ where: { id: value.pbn_id} })
      value.pending_meter = beamDetail.meters
    }
    if(value.jbn_id){
      const jobBeamDetail = await models.job_beam_receive_details.findOne({ where: { id: value.jbn_id} })
      value.pending_meter = jobBeamDetail.meters
    }
    if(value.non_pasarela_beam_id){
     const nonPasarelaBeamDetail = await models.non_pasarela_beam_details.findOne({ where: { id: value.non_pasarela_beam_id} })
     value.pending_meter = nonPasarelaBeamDetail.meters
    }
  }

  if(value.beam_type === "primary(pissing)") {
    if(!value.pissing_user_id) {
      throw new ApiError(400, "Pissing user id is required")
    }
    value.beam_type = "primary(advance)"
    value.is_pissing = true
    value.pissing_date = value.load_date
  }
    
 
  if(value.quality_id) {
    const quality = await qualityMasterService.findOneInhouseQuality({ where: { id: value.quality_id, company_id } })
    if(!quality) {
      throw new ApiError(404, "Quality not found")
    }
  }

  if(value.non_pasarela_beam_id) {
    const beam = await reportService.findOneNonpasarelaBeamStock({ where: { id: value.non_pasarela_beam_id} })
    if(!beam) {
      throw new ApiError(404, "Beam not found")
    }
  }

  if(value.jbn_id) {
    const jbn = await models.job_beam_receive_details.findOne({ where: { id: value.jbn_id} })
    if(!jbn) {
      throw new ApiError(404, "JBN not found")
    }
  }

  if(value.pbn_id) {
    const pbn = await models.recieve_size_beam_details.findOne({ where: { id: value.pbn_id} })
    if(!pbn) {
      throw new ApiError(404, "PBN not found")
    }
  }
  let status = value.beam_type === "primary(advance)" ? 'primary(advance)' : 'running'
  const beam = await models.loaded_beams.update({ ...value , status ,created_by : user_id, company_id }, { where: { id: value.loaded_beam_id } })

  res.locals.message = "Beam load report created successfully"
  return res.status(200).json(new ApiResponse(200, { beam }, "Beam load report created successfully"))
})


const updateLoadBeam = catchAsync(async (req, res) => {
     const user_id = req.user.id
     const company_id = req.query.company_id

     const permission = await permissionController.checkPermissionGranted({
       sub_module: "beam-load",
       opration: "update",
       user_id,
       company_id
     })
      
     if (!permission) {
       throw new ApiError(401, "Permission Denied");
     }
    
     const loadedBeamsSchema = Joi.object({
      quality_id: Joi.number().integer().positive().optional().allow(null),
      remark: Joi.string().optional().allow(null),
      peak : Joi.number().optional().allow(null),   // from inhouse weft detail
      read : Joi.number().optional().allow(null),   // from inhouse quality weft detail
      taka : Joi.number().optional().allow(null),
      meters : Joi.number().optional().allow(null),
      pano : Joi.string().optional().allow(null),
      ends_or_tars : Joi.number().optional().allow(null),
    })
     
    const {error, value} = loadedBeamsSchema.validate(req.body)
    if (error) {
      throw new ApiError(400, error)
    }

    
    if(value.quality_id) {
      const quality = await qualityMasterService.findOneInhouseQuality({ where: { id: value.quality_id, company_id } })
      if(!quality) {
        throw new ApiError(404, "Quality not found")
      }
    }

    const beam = await reportService.updateBeamLoad({ ...value },{ where: { id: req.params.id }})

    const loadedBeam = await models.loaded_beams.findOne({ 
      where: { id : req.params.id },
      include : [
        {
          model : models.job_beam_receive_details,
          required : false 
        },
        {
          model :  models.non_pasarela_beam_details,
          required : false
        },{
          model : models.recieve_size_beam_details,
          required : false
        }
      ]
    })

    
    if(!loadedBeam) {
      throw new ApiError(404, "Beam not found")
    }

    if(loadedBeam.jbn_id){
       await models.job_beam_receive_details.update({ ...value }, { where: { id: loadedBeam.jbn_id } })
    }

    if(loadedBeam.pbn_id){
      await models.recieve_size_beam_details.update({ ...value }, { where: { id: loadedBeam.pbn_id } })
    }

    if(loadedBeam.non_pasarela_beam_id){
      await models.non_pasarela_beam_details.update({ ...value }, { where: { id: loadedBeam.non_pasarela_beam_id } })
    }

    res.locals.message = "Beam load report updated successfully"
    return res.status(200).json(new ApiResponse(200, { beam }, "Beam load report updated successfully"))
})

const loadNbnBeam = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "beam-load",
    opration: "create",
    user_id,
    company_id
  })

  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const nbnSchema = Joi.object({
    machine_name : Joi.string().required(),
    BeamDetails : Joi.array().items(Joi.object({
      machine_no: Joi.number().required(),
      beam_no: Joi.string().required(),
      quality_id: Joi.number().integer().positive().required(),
      taka: Joi.number().integer().positive().required(),
      meters: Joi.number().required(),
      pano: Joi.number().required(),
      ends_or_tars: Joi.number().integer().positive().required(),
      peak : Joi.number().optional().allow(null),
      read : Joi.number().optional().allow(null),
    })).required()
  })

  const {error, value} = nbnSchema.validate(req.body)
  if (error) {
    throw new ApiError(400, error)
  }
  const beamDetails = value.BeamDetails
  for(let beamItem of beamDetails) {
    const detail = await models.non_pasarela_beams.create({
      machine_name: value.machine_name,
      quality_id: beamItem.quality_id,
      employee_id: 0,
      beam_type: "non pasarela (primary)",
      quality_group: "inhouse(gray)",
      company_id : company_id,
      created_by : req.user.id
    })
    const report = await models.non_pasarela_beam_details.create({ ...beamItem, is_pasarela : true, beam_status : 'running' ,created_by : user_id, company_id, non_pasarela_beam_id : detail.id})
     
    let beamLoad = {
      machine_name: value.machine_name,
      beam_type: 'primary',
      machine_no: beamItem.machine_no,
      quality_id: beamItem.quality_id,
      non_pasarela_beam_id: report.id,
      load_date: new Date(),
      peak : beamItem.peak,
      read : beamItem.read,
      pending_meter : beamItem.meters
    }
    const beam = await models.loaded_beams.create({ ...beamLoad, status : "running", created_by : user_id, company_id })  
  }

  res.locals.message = "Beam load report created successfully"
  return res.status(200).json(new ApiResponse(200, {}, "Beam load report created successfully"))
})

const loadBeamById = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  const id = req.params.id

  const loadedBeam = await models.loaded_beams.findOne({ 
    where: { id },
    include : [
      {
        model : models.job_beam_receive_details,
        required : false 
      },
      {
        model :  models.non_pasarela_beam_details,
        required : false
      },{
        model : models.recieve_size_beam_details,
        required : false
      }
    ]
  })

  return res.status(200).json(new ApiResponse(200, { loadedBeam }, "Loaded beam found successfully"))
})

const getNonpasarelaBeamList = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const quality_id = req.query.quality_id
  const is_job = req.query.is_job
  const machine_name = req.query.machine_name
  const is_secondary = req.query.is_secondary

  const rows = await reportService.getNonpasarelaBeamList({quality_id, company_id,is_job,is_secondary,machine_name})
  return res.status(200).json(new ApiResponse(200, { rows }, "Nonpasarela beam list found successfully"))
})

const getpasarelaBeamList = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const quality_id = req.query.quality_id
  const machine_name = req.query.machine_name
  const is_job = req.query.is_job
  const is_secondary = req.query.is_secondary
  const is_pissing = req.query.is_pissing
  
  const condition = {
    company_id, quality_id , machine_name 
  }

  if(is_pissing){
    condition.status = "non-pasarela"
  }else{
    condition.status = "pasarela"
  }


  if(is_job){
    condition.is_job = is_job
  }

  condition.is_secondary = is_secondary || false
  const rows = await models.loaded_beams.findAll({
    where : condition,
    attributes: {
      include: [
        [
          models.Sequelize.literal(`(
          SELECT COALESCE(
            job_beam_receive_details.beam_no,
            non_pasarela_beam_details.beam_no,
            recieve_size_beam_details.beam_no
          )
          FROM loaded_beams lb
          LEFT JOIN job_beam_receive_details ON lb.jbn_id = job_beam_receive_details.id
          LEFT JOIN non_pasarela_beam_details ON lb.non_pasarela_beam_id = non_pasarela_beam_details.id
          LEFT JOIN recieve_size_beam_details ON lb.pbn_id = recieve_size_beam_details.id
          WHERE lb.id = loaded_beams.id
        )`), 'beam_no'
        ]
      ]
    }, 
    include : [
      {
        model : models.job_beam_receive_details,
        required : false 
      },
      {
        model :  models.non_pasarela_beam_details,
        required : false
      },{
        model : models.recieve_size_beam_details,
        required : false
      }
    ]
  }) 

  // const rows = await reportService.getpasarelaBeamList({quality_id, company_id, machine_name})
  return res.status(200).json(new ApiResponse(200, { rows }, "pasarela beam list found successfully"))
})

const createPasarelaBeamStock = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    const permission = await permissionController.checkPermissionGranted({
      sub_module: "beam-stock-report",
      opration: "create",
      user_id,
      company_id
    })
    
    if (!permission) {
      throw new ApiError(401, "Permission Denied");
    }

    const validationSchema = Joi.object({
      beam_load_id : Joi.number().integer().positive().required(),
      secondary_loaded_beam_id : Joi.number().integer().positive().optional().allow(null),
      createdAt : Joi.string().required(),
      pasarela_id : Joi.number().integer().positive().required(), 
      // employee_id : Joi.number().integer().positive().required() 
    }).unknown(true)

    const arraySchema = Joi.array().items(validationSchema)

    const { error, value } = arraySchema.validate(req.body)
    if (error) {
      throw new ApiError(400, error)
    }

    for(let item of value) {
      // Right now pasarial id is employeee id 
      await models.loaded_beams.update({
        pasarela_id : item.pasarela_id,
        pasarela_date : item.createdAt,
        status : "pasarela",
        secondary_loaded_beam_id : item.secondary_loaded_beam_id
      }, {
        where : {
          id : item.beam_load_id
        }
      })
     
      if(item.secondary_loaded_beam_id){
        await models.loaded_beams.update({
          status : "pasarela",
          pasarela_id : item.pasarela_id,
          pasarela_date : item.createdAt
        }, {
          where : {
            id : item.secondary_loaded_beam_id
          }
        })
      }
    }

    return res.status(200).json(new ApiResponse(200, {}, "Nonpasarela beam stock created successfully"))
}) 

const getLoadedMachineList = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const machine_name = req.query.machine_name
  const machineDetail = await models.machines.findOne({where : {company_id, machine_name}})
  const rows = await reportService.getLoadedMachineList({company_id, machine_name})

  const lastBeam = await reportService.getLatBeamNo({company_id, machine_name})
  return res.status(200).json(new ApiResponse(200, { rows,machineDetail,lastBeam : lastBeam[0]?.last_beam_no }, "Loaded machine list found successfully"))
})


const finishLoadedBeam = catchAsync(async (req, res) => {
  
  const user_id = req.user.id
  const company_id = req.query.company_id
  const is_cut = +req.query.is_cut

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "beam-load",
    opration: "update",
    user_id,
    company_id
  })
   
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const schema = Joi.object({
    loaded_beam_id: Joi.number().integer().required(),
    is_completed: Joi.boolean().optional(),
  });

  const {value , error} = schema.validate(req.body)
   
  const loadedBeam = await models.loaded_beams.findOne({where : {id : value.loaded_beam_id, company_id}})

  if(!loadedBeam) {
    throw new ApiError(400, "Loaded machine not found")
  }
  
  console.log({
    status : !is_cut ? 'finished' : 'cut',
    is_completed : value.is_completed ?? 'false'
  }, "..................")
  await models.loaded_beams.update({
    status : !is_cut ? 'finished' : 'cut',
    is_completed : value.is_completed ?? 'false'
  }, {
    where : {
      id : value.loaded_beam_id,
      company_id
    }
  })

  res.locals.message = "Loaded machine finished successfully";
  return res.status(200).json(new ApiResponse(200, {}, "Loaded machine list found successfully"))
})

const reloadBeam = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const { beam_load_id, machine_no } = req.body

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "beam-load",
    opration: "update",
    user_id,
    company_id
  })
   
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  let payload = {
    status : "running", load_date: new Date(), created_by : user_id
  }

  if(machine_no){
    payload.machine_no = machine_no
  }
  const rows = await models.loaded_beams.update(payload,{ where : { id : beam_load_id, company_id, is_completed : false } })
  return res.status(200).json(new ApiResponse(200, { rows }, "Beam reloaded successfully"))
})

const cutToNonpasarelaBeam = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  
  const permission = await permissionController.checkPermissionGranted({
    sub_module: "beam-load",
    opration: "update",
    user_id,
    company_id
  })
   
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const { beam_load_id } = req.body
  const rows = await models.loaded_beams.update({status : "non-pasarela"},{ where : { id : beam_load_id, company_id } })
  return res.status(200).json(new ApiResponse(200, { rows }, "Beam cut successfully"))
})

const primaryAdvanceToRunning = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
    sub_module: "beam-load",
    opration: "update",
    user_id,
    company_id
  })
   
  if (!permission) {
    throw new ApiError(401, "Permission Denied");
  }

  const { beam_load_id } = req.body
  const loadBeam = await models.loaded_beams.findOne({where : {id : beam_load_id, company_id}})

  const existRunningBeam = await models.loaded_beams.findOne({where : {status : "running", machine_no : loadBeam.machine_no ,company_id}})

  if(existRunningBeam){
    throw new ApiError(400, `Beam already running in ${existRunningBeam.machine_no}'s machine`)
  }
  const rows = await models.loaded_beams.update({status : "running", created_by : user_id},{ where : { id : beam_load_id, company_id } })

  res.locals.message = `Beam advance successfully running on machine ${loadBeam.machine_no}`; ;
  return res.status(200).json(new ApiResponse(200, { rows }, "Beam advance successfully"))
})

const getSecondaryBeamList = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const quality_id = req.query.quality_id
  const rows = await reportService.getSecondaryBeamList({quality_id,company_id})
  return res.status(200).json(new ApiResponse(200, { rows }, "Secondary beam list found successfully"))
})

const getRunningList = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const quality_id = req.query.quality_id
  const machine_name = req.query.machine_name
  const machine_no = req.params.machine_no
  if(!machine_no || !machine_name){
    throw new ApiError(400, "Please provide machine no, quality id and machine name")
  }
  const rows = await reportService.getRunningBeamOnMachine({company_id, machine_no, machine_name})

  if(rows[0]?.quality_id != quality_id && quality_id){
      throw new ApiError(400, "Other quality running on this machine")
  }
  
  const runningBeamDetail = await models.loaded_beams.findOne({ 
    where: { id : rows[0]?.id || null, company_id },
    include : [
      {
        model : models.job_beam_receive_details,
        required : false 
      },
      {
        model :  models.non_pasarela_beam_details,
        required : false
      },{
        model : models.recieve_size_beam_details,
        required : false
      },
      {
        model : models.inhouse_quality,
        required :  true
      }
    ]
  })

  return res.status(200).json(new ApiResponse(200, { rows, runningBeamDetail }, "Running list found successfully"))
})

const beamCardList = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    let {page=0, pageSize=10000 , sortOn , sortOrder, status, machine_name, quality_id, from_date, to_date, is_secondary, beam_no, machine_no, is_job} = req.query

    const condition = {
        company_id
    }

    if(!status || status === "bhidan_of_beam"){
      condition.status = "running"
    }else{
      condition.status = status
    }

    if(quality_id){
      condition.quality_id = quality_id
    }

    if(machine_name){
      condition.machine_name = machine_name
    }

    if(is_secondary){
      condition.is_secondary = is_secondary
    }else{
      condition.is_secondary = false  
    }

    if(+is_job){
      condition.is_job= is_job
    }

    if(from_date && to_date){
      condition.created_at = createDateRange(from_date, to_date)
    }

    if(machine_no){
      condition.machine_no = machine_no
    }

    sortOn = sortOn || "id"
    sortOrder = sortOrder || "desc"
    let order = [[sortOn, sortOrder]]

    if(beam_no){
      const result = await reportService.getLoadedByBeamNo({beam_no, company_id})

      if(result.length > 0){
        condition.id = {
          [Op.in] : result.map(item => item.id)
        }
    }
  }

    const query = {
        where : condition,
        include : [
          {
            model : models.job_beam_receive_details,
            required : false 
          },
          {
            model : models.users,
            as : "createdBy"
          },
          {
            model : models.inhouse_quality,
            required : false
          },
          {
            model :  models.non_pasarela_beam_details,
            required : false
          },{
            model : models.recieve_size_beam_details,
            required : false
          },
          {
            model : models.users,
            as : "pasarela_user"
          },
          {
            model : models.users,
            as : "warper_user"
          },
          {
            model : models.users,
            as : "pissing_user"
          },{
            model : models.job_beam_sent
          }
        ]
    }
  
    let count = await models.loaded_beams.count(query)
    let list = await models.loaded_beams.findAll({...query, order})

    
    if (status === "bhidan_of_beam") {
      const { bhidan_of_month } = await models.companies.findOne({ 
        where: { id : company_id },
        attributes: ['bhidan_of_month'] // Only fetch necessary attribute
    });


    let result = list.filter(item => {
        item = item.get({ plain: true });
        const obj = item.job_beam_receive_detail || item.non_pasarela_beam_detail || item.recieve_size_beam_detail;
        const meters = item.job_beam_receive_detail ? item.job_beam_receive_detail.meter : obj?.meters;
        return meters <= bhidan_of_month;
    });

    list = result
    count = result.length
  }
  
    let startIndex = (page) * pageSize
    let endIndex = startIndex + pageSize

    let rows =  list.slice(startIndex, endIndex)

    const {total_meter, pending_meter} = list.reduce((acc, item) => {
      const obj = item.job_beam_receive_detail || item.non_pasarela_beam_detail || item.recieve_size_beam_detail;
      const meters = item.job_beam_receive_detail ? item.job_beam_receive_detail.meter : obj?.meters;

      if(meters){
        acc.total_meter += meters
      }
      if(item.pending_meter){
        acc.pending_meter += item.pending_meter
      }
      return acc
    }, {total_meter : 0, pending_meter : 0})
    return res.status(200).json(new ApiResponse(200, { rows, count, total_meter, pending_meter }, "Beam card list fetch successfully"))
})

const deleteBeamCardNonPasarelaBeam = catchAsync(async (req, res) => {
  const id = req.params.id
  try {
    const permission = await permissionController.checkPermissionGranted({
      sub_module: "beam-load",
      opration: "delete",
      user_id : req.user.id,
      company_id : req.query.company_id
    })
     
    if (!permission) {
      throw new ApiError(401, "Permission Denied");
    }
    const result = await models.loaded_beams.findOne({where : {id}})
    const non_pasarela_beam_id = result.non_pasarela_beam_id
    await models.loaded_beams.destroy({where : {id}})
    await models.non_pasarela_beam_details.destroy({where : {id : non_pasarela_beam_id}})
    return res.status(200).json(new ApiResponse(200, result, "Beam card deleted successfully"))
  } catch (error) {
    throw new ApiError(400, error)
  }
})


const getBeamStockReport = catchAsync(async (req, res) => {
  const company_id = req.query.company_id
  const from_date = req.query.from_date 
  const to_date = req.query.to_date

  let condition = '';
  

  if(from_date && to_date){
    condition = ` AND iq.createdAt BETWEEN '${from_date}' AND '${to_date}'`
  }

  const result = await models.sequelize.query(`
    (SELECT 
    iq.require_non_pasarela_beam, 
    iq.require_pasarela_beam, 
    iq.quality_name, 
    iq.quality_weight,
    iq.id,
    (
        SELECT COUNT(*)
        FROM loaded_beams lb 
        WHERE lb.quality_id = iq.id 
          AND lb.company_id = ${company_id} 
          AND lb.status = 'non-pasarela' AND lb.is_beam_stock_added = true
    ) AS non_pasarela_beam_count,
    (
	     SELECT COUNT(*)
          FROM loaded_beams lb 
        WHERE lb.quality_id = iq.id 
          AND lb.company_id = ${company_id} 
          AND lb.status = 'pasarela' AND lb.is_beam_stock_added = true AND lb.is_secondary=1
	 ) AS non_pasarela_beam_count_secondary,
    COUNT(
        CASE 
            WHEN COALESCE(jb.meter, npb.meters, rsb.meters) < c.bhidan_of_month AND lb.status = 'running' AND lb.is_beam_stock_added = true THEN 1 
            ELSE NULL 
        END
    ) AS beam_count_below_bhidan,
    (
	     SELECT COUNT(*)
          FROM loaded_beams lb 
        WHERE lb.quality_id = iq.id 
          AND lb.company_id = ${company_id} 
          AND lb.status = 'pasarela' AND DATE(lb.createdAt) = CURRENT_DATE AND lb.is_beam_stock_added = true
	 ) AS today_pasarela_beam
FROM 
    inhouse_quality iq
JOIN
    companies c ON c.id = iq.company_id
LEFT JOIN 
    loaded_beams lb ON lb.quality_id = iq.id AND lb.company_id = iq.company_id 
LEFT JOIN 
    job_beam_receive_details jb ON lb.jbn_id = jb.id
LEFT JOIN 
    non_pasarela_beam_details npb ON lb.non_pasarela_beam_id = npb.id
LEFT JOIN 
    recieve_size_beam_details rsb ON lb.pbn_id = rsb.id
WHERE 
    iq.company_id = ${company_id} ${condition}
GROUP BY 
    iq.id, iq.require_non_pasarela_beam, iq.require_pasarela_beam, iq.quality_name, iq.quality_weight)
    `, {
    type: QueryTypes.SELECT
  });

  res.status(200).json(new ApiResponse(200, result, "Beam stock report fetch successfully"))
})

const getBeamTodayReportList = catchAsync(async (req, res) => {
  const company_id = req.query.company_id
  const user_id = req.user.id

  const today_non_pasarela_beam = await models.loaded_beams.findAll({
    where : {
      company_id,
      status : "non-pasarela",
      is_beam_stock_added : true,
      createdAt : {
        [Op.gte] : new Date()
      }
    }
  })

   const today_pasarela_beam = await models.loaded_beams.findAll({
     where : {
       company_id,
       status : "pasarela",
       is_beam_stock_added : true,
       createdAt : {
         [Op.gte] : new Date()
       }
     }
   })


   let today_bhidan_beam_records = await models.sequelize.query(`
     SELECT 
    lb.*,
    COALESCE(jb.meter, npb.meters, rsb.meters) AS meter
  FROM 
    loaded_beams lb
  LEFT JOIN 
    job_beam_receive_details jb ON lb.jbn_id = jb.id
  LEFT JOIN 
    non_pasarela_beam_details npb ON lb.non_pasarela_beam_id = npb.id
  LEFT JOIN 
    recieve_size_beam_details rsb ON lb.pbn_id = rsb.id
  JOIN 
    inhouse_quality iq ON lb.quality_id = iq.id
  JOIN 
    companies c ON iq.company_id = c.id
  WHERE 
    lb.company_id = ${company_id}
    AND COALESCE(jb.meter, npb.meters, rsb.meters) >= c.bhidan_of_month
    AND lb.status = 'running'
    AND lb.is_beam_stock_added = true AND DATE(lb.createdAt) = CURRENT_DATE
    `, {
     type: QueryTypes.SELECT
   })
 
  res.status(200).json(new ApiResponse(200, {
    today_non_pasarela_beam,
    today_pasarela_beam,
    today_bhidan_beam_records
  }, "Beam stock report fetch successfully"))
})

module.exports = {
  createOtherReport,
  getOtherReports,
  getOtherReportById,
  updateOtherReport,
  deleteOtherReport,
  getEmployeeAttandanceReport,
  getEmployeeAttandanceReportById,
  updateEmployeeAttandanceReport,
  deleteEmployeeAttandanceReport,
  createEmployeeAttandanceReport,
  getParticularWastageList,
  createWastageSaleReport,
  getWastageSaleReportById,
  updateWastageSaleReport,
  getWastageSaleReportList,
  getDenierwiseWastageReportList,
  getDenierwiseWastageReportById,
  updateDenierwiseWastageReport,
  deleteDenierwiseWastageReport,
  createDenierwiseWastageReport,
  createWastageReportTask,
  getWastageReportTasks,
  getWastageReportTaskById,
  updateWastageReportTask,
  deleteWastageReportTask,
  createDailyTfoReport,
  getDailyTfoReportById,
  getDailyTfoReportList,
  updateDailyTfoReport,
  deleteDailyTfoReport,
  createWindingReport,
  getWindingReportById,
  getWindingReportList,
  updateWindingReport,
  deleteWindingReport,
  createRollStockReport,
  getRollStockReportList,
  createAssignRollReports,
  getAssignRollReportsById,
  updateAssignRollReports,
  deleteAssignRollReports,
  getAssignRollReportsList,
  createCheckTakaReport,
  getCheckTakaReportById,
  getCheckTakaReportList,
  updateCheckTakaReport,
  deleteCheckTakaReport,
  deleteWastageSaleReport,
  createBeamStock,
  loadBeam,
  loadNbnBeam,
  updateLoadBeam,
  loadBeamById,
  getNonpasarelaBeamList,
  createPasarelaBeamStock,
  getpasarelaBeamList,
  getLoadedMachineList,
  finishLoadedBeam,
  reloadBeam,
  cutToNonpasarelaBeam,
  primaryAdvanceToRunning,
  primaryAdvanceToRunning,
  getSecondaryBeamList,
  getRunningList,
  getLastBeam,
  beamCardList,
  deleteBeamCardNonPasarelaBeam,
  getBeamStockReport,
  getBeamTodayReportList
}


// - order no detail api
// {{URL}}/order-master/yarn-order/list?company_id=17&order_no=2

// - order dropdown of yarn_stock_company_id
// {{URL}}/dropdown/yarn_order_no/list/8?company_id=17


