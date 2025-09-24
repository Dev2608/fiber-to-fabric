const Joi = require("joi");
const { user_role } = require("../constants/user_role");
const ApiError = require("../utils/apiError");
const { ApiResponse } = require("../utils/apiResponse");
const catchAsync = require("../utils/catchAsync");
const {
  userService,
  supervisorService,
  partyService,
  brokerService,
  supplierService,
  employeService,
  vehicleService,
  otpService,
} = require("../services");
const _ = require("lodash");
const bcrypt = require("bcryptjs");
const salt = bcrypt.genSaltSync(10);
const models = require("../models");
const { Op } = require("sequelize");
const permissionController = require("./permission.controller");
const { genrateRandomPassword } = require("../utils/generateOTP");
const { sendPasswordToMobileNumber } = require("../services/otp.service");
const pagination = require("../utils/pagination");
const supplier_broker = require("../models/supplier_broker");

// create users controllers
const createRoleBaseUsers = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();
  const role_id = req.params.role_id;

  const isPermission = await permissionController.checkPermissionGranted({
    sub_module: user_role[role_id],
    opration: "create",
    user_id: req.user.id,
    company_id: req.query.company_id,
  });
  if (!isPermission) {
    throw new ApiError(403, "You don't have permission to create user");
  }

  const authSchema = Joi.object()
    .keys({
      first_name: Joi.string().optional(),
      last_name: Joi.string().optional(),
      mobile: Joi.string().optional(),
      email: Joi.string()
        .email({ minDomainSegments: 2 })
        .message("Email Address is not valid")
        .optional(),
      address: Joi.string().optional(),
      role_id: Joi.number().optional().default(1),
      // password: Joi.string().when('role_id', {
      //     is: Joi.number().equal(6),
      //     then: Joi.optional(),
      //     otherwise: Joi.required(),
      //   }),
      salary: Joi.number().when("role_id", {
        is: Joi.number().equal(8),
        then: Joi.required(),
        otherwise: Joi.optional(),
      }),
      gst_no: Joi.string().optional().allow(null, ""),
      adhar_no: Joi.string()
        .optional()
        .pattern(/^\d{12}$/),
      pancard_no: Joi.string().optional(),
      username: Joi.string().optional(),
      company_id: Joi.number().required(),
      gst_registered_date : Joi.date().optional().allow(null),
    })
    .unknown(true);
  let { value, error } = authSchema.validate({
    ...req.body,
    role_id,
    company_id: req.query.company_id,
  });

  if (error) {
    throw new ApiError(401, error);
  }

  const existUser = await userService.findOneUser({
    where: {
      mobile: value.mobile,
      company_id: value.company_id,
    },
  });

  if (existUser) {
    await t.rollback()
    throw new ApiError(409, "User is alredy exist with same number");   
  }

  if (role_id == 4) {
    const existUserWithSameEmail = await userService.findOneUser({
      where: {
        email: value.email,
        company_id: value.company_id,
      },
    });

    if (existUserWithSameEmail) {
      await t.rollback()
      throw new ApiError(409, "User is alredy exist with same email");
    }
  }

  const userNameExist = await userService.findOneUser({
    where: {
      username: value.username,
    },
  });

  if (userNameExist) {
    await t.rollback()
    throw new ApiError(
      409,
      "Username is already occupied from some user. try other username"
    );
  }
  const password = genrateRandomPassword();
  if (password) {
    value.password = bcrypt.hashSync(password, salt);
  }

  //   create user and added into token
  let user = null
  try{
    user = await userService.createUser(
    { ...value, role_id, otp_verified: 1, registration_step: 2 },
    t
  );
  switch (role_id) {
    case "2": // add supervisor user
      req.supervisor = user.dataValues;
      const supervisor = await addSupervisorUser(req, res, t);
      user = { ...user.dataValues, ...supervisor };
      await t.commit();
      break;
    case "3":
      // add broker releted fields
      // add party for broker
      req.broker = user.dataValues;
      let broker;
      if (value.party_ids.length) {
        broker = await addBrokerUser(req, res, t);
      }
      user = { ...user.dataValues, broker };
      await t.commit();
      break;
    case "4":
      // add party field and broker association
      req.party = user.dataValues;
      const party = await addPartyUser(req, res, t);
      user = { ...user.dataValues, ...party };
      await t.commit();
      break;
    case "5": // supplier
      req.supplier = user.dataValues;
      const supplier = await addSupplierUser(req, res, t);
      user = { ...user.dataValues, ...supplier };
      await t.commit();
      break;
    case "6": // employe
      req.employee = user.dataValues;
      const employee = await addEmployeeUser(req, res, t);
      user = { ...user.dataValues, ...employee };
      await t.commit();
      break;
    case "7": // collection user
      await t.commit();
      break;
    case "8": //accountant
      await t.commit();
      break;
    case "9": // vehicle user
      req.vehicle = user.dataValues;
      const vehicle = await addVehicleDetail(req, res, t);
      user = { ...user.dataValues, ...vehicle };
      await t.commit();
      break;
    case "12" : 
    case "13":
      // 
      req.userDetail = user.dataValues;
      const userDetail = await addFoldingMendingDetail(req, res, t);
      user = { ...user.dataValues, ...userDetail };
      await t.commit();
      break;
    default:
      await t.commit();
      break;
  }}catch(error){
    await t.rollback();
    console.log(error)
    res.status(500).json(new ApiResponse(500, error));
  }
  // user created successfully send password by otp or email

  // await otpService.sendPasswordToMobileNumber({
  //   to: user.mobile,
  //   message: `Your login credentials for Fiber to Fabric are: Username - ${user.username}, Password - ${password}.`,
  // });

  res.locals.message = `${
    value.username
      ? value.username
      : user_role[role_id].charAt(0).toUpperCase() + user_role[role_id].slice(1)
  } created successfully.`;
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { user },
        `${
          user_role[role_id].charAt(0).toUpperCase() +
          user_role[role_id].slice(1)
        } created successfully.`
      )
    );
});

const addSupervisorUser = async (req, res, t) => {
  try {
    const { id } = req.supervisor;
    const { supervisor_type, company_ids } = req.body;
    const supervisorSchema = Joi.object().keys({
      id: Joi.number().required(),
      supervisor_type: Joi.string().valid("senior", "super_senior").required(),
      // company_ids : Joi.array().required().items(Joi.number())
    });

    let { value, error } = supervisorSchema.validate({
      id,
      supervisor_type,
    });

    if (error) {
      throw new ApiError(401, error);
    }

    const supervisorType = await supervisorService.addSupervisor(
      {
        user_id: id,
        supervisor_type,
      },
      t
    );

    console.log('new changes')

    //  let supervisorComany = await supervisorService.addSupervisorCompany(company_ids.map(cid =>  {
    //     return {
    //         user_id : id,
    //         company_id : cid
    //     }
    //  }),t)

    if (!supervisorType) {
      await t.rollback();
    }
    return { supervisorType };
  } catch (error) {
    await t.rollback();
    console.log(error);
    return null;
  }
};

const addBrokerUser = async (req, res, t) => {
  try {
    // add broker validation and store in broker_party table and retrun broker party details
    
    const user_id = req.broker.id;
    const party_ids = req.body.party_ids;
    const brokerSchema = Joi.object().keys({
      user_id: Joi.number().required(),
      party_ids: Joi.array().items(Joi.number().required()),
    });

    let { value, error } = brokerSchema.validate({
      user_id,
      party_ids,
    });

    if (error) {
      throw new ApiError(401, error);
    }

    // delete all existing user then create
    await brokerService.deleteBrokerParty({ where: { broker_id: user_id } });
    if(party_ids?.length === 0) return
    const broker = await brokerService.addBrokerParty(
      party_ids.map((party_id) => {
        return {
          broker_id: user_id,
          party_id,
        };
      }),
      t
    );
    // add party_id and broker_id in broker_party table
    return broker;
  } catch (error) {
    await t.rollback();
    console.log(error);
    return null;
  }
};

const addPartyUser = async (req, res, t) => {
  try {
    // add party validation and store in party detail table and retrun party details
    const { id } = req.party;
    const {
      checker_name,
      checker_number,
      delivery_address,
      overdue_day_limit,
      credit_limit,
      broker_ids,
      company_name,
      company_gst_number,
    } = req.body;
    const partyValidation = Joi.object({
      id: Joi.number().integer().positive().allow(null),
      checker_name: Joi.string().allow(null),
      checker_number: Joi.string().allow(null),
      delivery_address: Joi.string().allow(null),
      overdue_day_limit: Joi.number().integer().positive().allow(null),
      credit_limit: Joi.number().precision(2).allow(null),
      broker_ids: Joi.array().items(Joi.number().required()),
      company_name: Joi.string().allow(null),
      company_gst_number: Joi.string().allow(null),
    });

    let { value, error } = partyValidation.validate({
      id,
      checker_name,
      checker_number,
      delivery_address,
      overdue_day_limit,
      credit_limit,
      broker_ids,
      company_name,
      company_gst_number,
    });

    if (error) {
      throw new ApiError(401, error);
    }

    const party = await partyService.addPartyUser(
      {
        user_id: id,
        checker_name,
        checker_number,
        delivery_address,
        overdue_day_limit,
        credit_limit,
        company_name,
        company_gst_number,
      },
      t
    );

    let broker;
    if (broker_ids) {
      broker = await brokerService.addBrokerParty(
        broker_ids.map((broker_id) => {
          return {
            party_id: id,
            broker_id,
          };
        }),
        t
      );
    }

    return { party: party.dataValues, broker };
  } catch (error) {
    await t.rollback();
    console.log(error);
    return null;
  }
};

const addSupplierUser = async (req, res, t) => {
  try {
    const user_id = req.supplier.id;
    const {company_id} = req.query ; 
    const {
      supplier_name,
      supplier_company,
      hsn_code,
      broker_id,
      supplier_types,
    } = req.body;
    const supplierSchema = Joi.object({
      user_id: Joi.number().integer().required(),
      supplier_name: Joi.string().required(), 
      supplier_company: Joi.string().required(),
      hsn_code: Joi.string().allow(null).optional(), // Assuming hsn_code can be null
      broker_id: Joi.array().items(Joi.number().required()).required(),
      supplier_types: Joi.array().items(
      Joi.string().valid(
        "purchase/trading",
        "job", 
        "yarn",
        "other",
        "re-work"
      )
      ),
    });
    let { value, error } = supplierSchema.validate({
      user_id,
      supplier_name,
      supplier_company,
      hsn_code,
      broker_id,
      supplier_types,
    });
    console.log(value);
    

    if (error) {
      throw new ApiError(401, error);
    }

    const supplierName = await supplierService.findSupplierName({
      where: {
        supplier_name,
        company_id: req.query.company_id,
      },
    });

    if (!supplierName) {
      const createSupplier = await supplierService.createSuppliername(
        { supplier_name, company_id : req.query.company_id },
        t
      );
    }

    const existSupplier = await supplierService.getSupplierByCondition({
      where: { supplier_name, supplier_company },
    });

    if (existSupplier) {
      throw new ApiError(401, "supplier already exist");
    }

    const supplier = await supplierService.createSupplier(
      { user_id, supplier_name, supplier_company, hsn_code, broker_id: broker_id[0] },
      t
    );

    const supplier_type = await supplierService.createSupplierTypes(
      supplier_types.map((type) => {
        return {
          type,
          user_id,
        };
      }),
      t
    );

    console.log("Comes inside this function");

    

    // Create supplier broker 
    const supplier_broker = await supplierService.createSupplierBroker(
      broker_id.map((broker_id) => {
        return {
          company_id: company_id, 
          broker_id: broker_id, 
          supplier_id: user_id
        }
      }), 
      t
    )

    return { supplier, supplier_type, supplier_broker };
  } catch (error) {
    await t.rollback();
    console.log(error);
    throw error;
  }
};

const addEmployeeUser = async (req, res, t) => {
  try {
    const user_id = req.employee.id;
    const {
      employee_type_id,
      salary_type,
      joining_date,
      company_id,
      machineNo_from,
      machineNo_to,
      tds,
      salary,
      per_attendance,
      per_meter,
    } = req.body;
    const employerSchema = Joi.object({
      user_id: Joi.number().integer().allow(null),
      employee_type_id: Joi.number().required(),
      joining_date: Joi.date().required(),
      company_id: Joi.number().integer().required(),
      salary_type: Joi.string()
        .valid(
          "work basis",
          "monthly",
          "attendance",
          "on production",
          "BEAM warpar",
          "BEAM pasaria"
        )
        .required(),
      machineNo_from: Joi.when("salary_type", {
        is: "work basis",
        then: Joi.number().required(),
        otherwise: Joi.valid(null).optional(),
      }),
      machineNo_to: Joi.when("salary_type", {
        is: "work basis",
        then: Joi.number().required().greater(Joi.ref("machineNo_from")),
        otherwise: Joi.valid(null).optional(),
      }),
      salary: Joi.when("salary_type", {
        is: "monthly",
        then: Joi.number().required(),
        otherwise: Joi.valid(null, 0).optional(),
      }),
      per_attendance: Joi.when("salary_type", {
        is: "attendance",
        then: Joi.number().required(),
        otherwise: Joi.valid(0.0, "0.00").optional(),
      }),
      per_meter: Joi.when("salary_type", {
        is: "on production",
        then: Joi.number().required(),
        otherwise: Joi.valid(0.0, "0.00").optional(),
      }),
      tds: Joi.number().precision(2),
      shift: Joi.boolean().optional().valid("day", "night"),
    });
    let { value, error } = employerSchema.validate({
      user_id,
      salary_type,
      joining_date,
      company_id,
      machineNo_from,
      machineNo_to,
      tds,
      salary,
      per_attendance,
      per_meter,
      employee_type_id,
    });

    if (error) {
      throw new ApiError(401, error);
    }

    const employee = await employeService.createEmploye(
      {
        user_id,
        employee_type_id,
        salary_type,
        joining_date,
        company_id,
        salary,
        machineNo_from,
        machineNo_to,
        tds,
        per_attendance,
        per_meter,
        shift: value.shift,
      },
      t
    );

    return { employee };
  } catch (error) {
    await t.rollback();
    console.log(error);
    throw error;
  }
};

const addVehicleDetail = async (req, res, t) => {
  try {
    const user_id = req.vehicle.id;
    const { vehicleNo, vehicleName, rateType, pricePerRate } = req.body;

    const vehicleSchema = Joi.object({
      user_id: Joi.number().integer().required(),
      vehicleNo: Joi.string().required(),
      vehicleName: Joi.string().required(),
      rateType: Joi.string().valid("perTaka", "perMeter").required(),
      pricePerRate: Joi.number().positive().precision(2).required(),
    });
    const { value, error } = vehicleSchema.validate({
      user_id,
      vehicleName,
      vehicleNo,
      rateType,
      pricePerRate,
    });

    if (error) {
      throw new ApiError(401, error);
    }

    const vehicle = await vehicleService.createVehicle(
      { user_id, vehicleName, vehicleNo, rateType, pricePerRate },
      t
    );

    return { vehicle };
  } catch (error) {
    await t.rollback();
    console.log(error);
    throw error;
  }
};

// update user controllers
const updateRoleBaseUsers = catchAsync(async (req, res) => {
  const t = await models.sequelize.transaction();
  const role_id = req.params.role_id;
  const user_id = req.params.id;
  const isPermission = await permissionController.checkPermissionGranted({
    sub_module: user_role[role_id],
    opration: "update",
    user_id: req.user.id,
    company_id: req.query.company_id,
  });
  if (!isPermission) {
    throw new ApiError(403, "you don't have permission to create user");
  }
  const authSchema = Joi.object()
    .keys({
      first_name: Joi.string().optional(),
      last_name: Joi.string().optional(),
      mobile: Joi.string().optional(),
      email: Joi.string()
        .email({ minDomainSegments: 2 })
        .message("Email Address is not valid")
        .optional(),
      address: Joi.string().optional().allow(null),
      registration_step: Joi.number().optional().default(1),
      gst_no: Joi.string().optional().allow(null, ""),
      salary: Joi.number().optional().allow(null),
      adhar_no: Joi.string()
        .optional()
        .pattern(/^\d{12}$/),
      pancard_no: Joi.string().optional().allow(null),
      username: Joi.string().optional().allow(null),
      password: Joi.string().optional().allow(null),
      is_active: Joi.boolean().optional(),
      gst_registered_date : Joi.date().optional().allow(null),
    })
    .unknown(true);
  let { value, error } = authSchema.validate(req.body);

  if (error) {
    throw new ApiError(401, error);
  }

  if(value.mobile){
    const existNumber = await userService.findOneUser({
      where: { mobile: value.mobile, id : {[Op.ne] : user_id}  },
    })

    if(existNumber){
      throw new ApiError(401, "mobile number already exist")
    }
  }

  if (value.password) {
    value.password = bcrypt.hashSync(value.password, salt);

  }

  let existUser = await userService.findOneUser({
    where: { id: user_id, company_id: req.query.company_id },
  });

  if (!existUser) {
    throw new ApiError(404, "user not found");
  }

  let user = await userService.updateUser(value, { where: { id: user_id } }, t);
  switch (role_id) {
    case "2": // add supervisor user
      req.supervisor = user.dataValues;
      let supervisor = {};
      if (value.supervisor_type) {
        supervisor = await updateSupervisorUser(req, res, t);
      }
      user = { ...user.dataValues, ...supervisor };
      await t.commit();
      break;
    case "3": //update broker
      req.broker = user.dataValues;
      let broker = {};
      if (value.party_ids?.length) {
        broker = await addBrokerUser(req, res, t);
      }
      user = { ...user.dataValues, broker };
      await t.commit();
      break;
    case "4": // update party
      req.party = user.dataValues;
      let party = {};
      if (
        value.checker_name ||
        _.has(value, 'due_day_limit_active') ||
        value.checker_number ||
        value.delivery_address ||
        value.overdue_day_limit ||
        value.credit_limit ||
        value.broker_ids ||
        value.company_name ||
        value.company_gst_number
      ) {
        party = await updatePartyUser(req, res, t);
      }
      user = { ...user.dataValues, ...party };
      await t.commit();
      break;
    case "5": //update supplier
      req.supplier = user.dataValues;
      let supplier = {};
      if (
        value.user_id ||
        value.supplier_name ||
        value.supplier_company ||
        value.hsn_code ||
        value.broker_id ||
        value.supplier_types
      ) {
        supplier = await updateSupplierUser(req, res, t);
      }
      user = { ...user.dataValues, ...supplier };
      await t.commit();
      break;
    case "6": //update employee
      req.employee = user.dataValues;
      let employee = {};
      if (
        value.type_name ||
        value.salary_type ||
        value.joining_date ||
        value.company_id ||
        value.machineNo_from ||
        value.machineNo_to ||
        value.tds || value.shift || value.per_attendance || value.per_meter
      ) {
        employee = await updateEmployeeUser(req, res, t);
      }
      user = { ...user.dataValues, ...employee };
      await t.commit();
      break;
    case "7": // collection user
      await t.commit();
      break;
    case "8": // update accountant
      await t.commit();
      break;
    case "9": // vehicle user
      req.vehicle = user.dataValues;
      let vehicle = {};
      if (
        value.vehicleName ||
        value.vehicleNo ||
        value.rateType ||
        value.pricePerRate
      ) {
        vehicle = await updateVehicleUser(req, res, t);
      }
      user = { ...user.dataValues, ...vehicle };
      await t.commit();
      break;
    case "12":
    case "13":
      req.userDetail = user.dataValues;
      let userDetail = {};
      if (
        value.is_regular_per_taka ||
        value.regular_rate ||
        value.is_rework_per_taka ||
        value.is_folding ||
        value.rework_rate ||
        value.from_taka_number ||
        value.to_taka_number 
      ) {
        userDetail = await updateFoldingMendingUser(req, res, t);
      }
      user = { ...user.dataValues, ...userDetail };
      await t.commit();
      break;
    default:
      break;
  }

  if(value.password){
    await otpService.sendPasswordToMobileNumber({
      to: user.mobile,
      message: `Your login credentials for Fiber to Fabric are: Username - ${user.username}, Password - ${value.password}.`,
    });
  }
  
  res.locals.message = `${existUser.first_name} ${
    existUser.last_name ? existUser.last_name : ""
  } updated successfully.`;
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { user },
        `${
          user_role[role_id].charAt(0).toUpperCase() +
          user_role[role_id].slice(1)
        } updated successfully.`
      )
    );
});

const updateSupervisorUser = async (req, res, t) => {
  try {
    const { id } = req.supervisor;
    const { supervisor_type, company_ids } = req.body;
    const supervisorSchema = Joi.object().keys({
      id: Joi.number().required(),
      supervisor_type: Joi.string().valid("senior", "super_senior").required(),
      // company_ids : Joi.array().required().items(Joi.number())
    });

    let { value, error } = supervisorSchema.validate({
      id,
      supervisor_type,
    });

    if (error) {
      throw new ApiError(401, error);
    }

    const supervisorType = await supervisorService.updateSupervisor(
      { supervisor_type },
      { where: { user_id: id } },
      t
    );

    //    let supervisorComany
    //     if(company_ids?.length){
    //         await supervisorService.deleteSupervisorCompany({where : {user_id : id}})
    //         supervisorComany = await supervisorService.addSupervisorCompany(company_ids.map(cid =>  {
    //             return {
    //                 user_id : id,
    //                 company_id : cid
    //             }
    //          }),t)
    //     }

    if (!supervisorType) {
      await t.rollback();
    }
    return { supervisorType };
  } catch (error) {
    await t.rollback();
    console.log(error);
    return null;
  }
};

const updatePartyUser = async (req, res, t) => {
  try {
    const { id } = req.party;
    const {
      checker_name,
      due_day_limit_active,
      checker_number,
      delivery_address,
      overdue_day_limit,
      credit_limit,
      broker_ids,
      company_name,
      company_gst_number,
    } = req.body;

    const partyValidation = Joi.object({
      id: Joi.number().integer().positive().allow(null),
      checker_name: Joi.string().allow(null),
      checker_number: Joi.string().allow(null),
      delivery_address: Joi.string().allow(null),
      overdue_day_limit: Joi.number().integer().positive().allow(null),
      credit_limit: Joi.number().precision(2).allow(null),
      broker_ids: Joi.array().items(Joi.number().required()).optional(),
      company_name: Joi.string().allow(null),
      company_gst_number: Joi.string().allow(null),
      due_day_limit_active: Joi.boolean().optional(),
    });

    let { value, error } = partyValidation.validate({
      id,
      checker_name,
      due_day_limit_active,
      checker_number,
      delivery_address,
      overdue_day_limit,
      credit_limit,
      broker_ids,
      company_name,
      company_gst_number,
    });

    if (error) {
      throw new ApiError(401, error);
    }
    const { id: user_id, ...rest } = value;
    const party = await partyService.updatePartyUser(
      rest,
      { where: { user_id } },
      t
    );

    let broker;
    if (broker_ids) {
      const res = await brokerService.deleteBrokerParty(
        { where: { party_id: user_id } },
        t
      );
      console.log(res);
      broker = await brokerService.addBrokerParty(
        broker_ids.map((broker_id) => {
          return {
            party_id: id,
            broker_id,
          };
        }),
        t
      );
    }

    return { party: party.dataValues, broker };
  } catch (error) {
    await t.rollback();
    console.log(error);
    return null;
  }
};

const updateSupplierUser = async (req, res, t) => {
  try {
    const user_id = req.supplier.id;
    const {company_id} = req.query ;
    const {
      supplier_name,
      supplier_company,
      hsn_code,
      broker_id,
      supplier_types,
    } = req.body;
    const supplierSchema = Joi.object({
      user_id: Joi.number().integer().required(),
      supplier_name: Joi.string().required(),
      supplier_company: Joi.string().required(),
      hsn_code: Joi.string().allow(null).optional(), // Assuming hsn_code can be null
      broker_id: Joi.array().items(Joi.number().required()).optional(),
      supplier_types: Joi.array().items(
        Joi.string().valid(
          "purchase/trading",
          "job",
          "yarn",
          "other",
          "re-work"
        )
      ),
    });
    let { value, error } = supplierSchema.validate({
      user_id,
      supplier_name,
      supplier_company,
      hsn_code,
      broker_id,
      supplier_types,
    });

    if (error) {
      throw new ApiError(401, error);
    }

    const supplier = await supplierService.updateSupplierUser(
      { supplier_name, supplier_company, hsn_code, broker_id: broker_id[0]},
      { where: { user_id } },
      t
    );
    let supplier_type;
    if (supplier_types) {
      await supplierService.deleteSupplierType({ where: { user_id } }, t);
      supplier_type = await supplierService.createSupplierTypes(
        supplier_types.map((type) => {
          return {
            type,
            user_id,
          };
        }),
        t
      );
    }

    let broker_info ; 
    if (broker_id){
      await supplierService.deleteSupplierBroker({
        where: { supplier_id: user_id }
      }, t);
      
      broker_info = await supplierService.createSupplierBroker(
        broker_id.map((element) => ({
          company_id: company_id,
          supplier_id: user_id,
          broker_id: element
        })), 
        t
      );
    }

    

    if (!supplier || !supplier_types || !broker_info) {
      await t.rollback();
    }

    return { supplier, supplier_type, broker_info };
  } catch (error) {
    await t.rollback();
    console.log(error);
    return null;
  }
};

const updateEmployeeUser = async (req, res, t) => {
  try {
    const user_id = req.employee.id;
    const {
      employee_type_id,
      salary_type,
      joining_date,
      company_id,
      machineNo_from,
      machineNo_to,
      tds,
      salary,
      per_attendance,
      per_meter,
      shift
    } = req.body;
    const employerSchema = Joi.object({
      user_id: Joi.number().integer().allow(null),
      type_name: Joi.string().optional(),
      employee_type_id: Joi.number().optional(),
      salary_type: Joi.string()
        .valid(
          "work basis",
          "monthly",
          "attendance",
          "on production",
          "BEAM warpar",
          "BEAM pasaria"
        )
        .optional(),
      joining_date: Joi.date().optional(),
      company_id: Joi.number().integer().optional(),
      machineNo_from: Joi.when("salary_type", {
        is: "work basis",
        then: Joi.number().required(),
        otherwise: Joi.valid(null).optional(),
      }).optional(),
      machineNo_to: Joi.when("salary_type", {
        is: "work basis",
        then: Joi.number().required().greater(Joi.ref("machineNo_from")),
        otherwise: Joi.valid(null).optional(),
      }).optional(),
      salary: Joi.when("salary_type", {
        is: "monthly",
        then: Joi.number().required(),
        otherwise: Joi.valid(null).optional(),
      }).optional(),
      per_attendance: Joi.when("salary_type", {
        is: "attendance",
        then: Joi.number().required(),
        otherwise: Joi.valid(0.0, "0.00").optional(),
      }).optional(),
      per_meter: Joi.when("salary_type", {
        is: "on production",
        then: Joi.number().required(),
        otherwise: Joi.valid(0.0, "0.00").optional(),
      }).optional(),
      tds: Joi.number().precision(2).optional(),
      shift: Joi.string().valid("day", "night").optional(),
    });
    let { value, error } = employerSchema.validate({
      user_id,
      employee_type_id,
      salary_type,
      joining_date,
      company_id,
      machineNo_from,
      machineNo_to,
      tds,
      salary,
      per_attendance,
      per_meter,
      shift
    });

    if (error) {
      throw new ApiError(401, error);
    }
    const { user_id: id, ...rest } = value;
    const employee = await employeService.updateEmploye(
      rest,
      { where: { user_id: id } },
      t
    );

    return { employee };
  } catch (error) {
    await t.rollback();
    console.log(error);
    throw error;
  }
};

const updateVehicleUser = async (req, res, t) => {
  try {
    const user_id = req.vehicle.id;
    const { vehicleNo, vehicleName, rateType, pricePerRate } = req.body;
    const vehicleSchema = Joi.object({
      user_id: Joi.number().integer().required(),
      vehicleNo: Joi.string().optional(),
      vehicleName: Joi.string().optional(),
      rateType: Joi.string().valid("perTaka", "perMeter").optional(),
      pricePerRate: Joi.number().positive().precision(2).optional(),
    });
    const { value, error } = vehicleSchema.validate({
      user_id,
      vehicleName,
      vehicleNo,
      rateType,
      pricePerRate,
    });

    if (error) {
      throw new ApiError(401, error);
    }
    const vehicle = await vehicleService.updateVehicle(
      value,
      { where: { user_id } },
      t
    );

    return { vehicle };
  } catch (error) {
    throw error;
  }
};

// collection user api and accountent user api for get and listing
const getCollectionUserById = catchAsync(async (req, res) => {
  const user_id = req.params.id;
  let collection_user = await userService.findOneUser({
    where: { id: user_id, role_id: 7 },
  });

  if (!collection_user) {
    throw new ApiError(404, "broker not found");
  }

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { user: collection_user },
        "Collection Users fetch successfully"
      )
    );
});

const getCollectionUsers = catchAsync(async (req, res) => {
  let { page, pageSize, search, sortOn, sortOrder } = req.query;
  const company_id = req.query.company_id;
  let condition = { role_id: 7, company_id };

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
          first_name: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          last_name: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          mobile: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          email: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          address: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          gst_no: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          adhar_no: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          pancard_no: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          username: {
            [Op.like]: `%${search}%`,
          },
        },
      ],
    };
  }
  let order = [[sortOn, sortOrder]];
  const collectionUserList = await userService.getAllUsers(
    condition,
    { page, pageSize },
    order
  );

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { collectionUserList },
        "Collection Users fetch successfully"
      )
    );
});

const getAccountantUserById = catchAsync(async (req, res) => {
  const user_id = req.params.id;
  let accountant_user = await userService.findOneUser({
    where: { id: user_id, role_id: 8 },
  });

  if (!accountant_user) {
    throw new ApiError(404, "user not found");
  }

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { user: accountant_user },
        "Collection Users fetch successfully"
      )
    );
});

const getAccountantUsers = catchAsync(async (req, res) => {
  let { page, pageSize, search, sortOn, sortOrder } = req.query;
  const company_id = req.query.company_id;
  let condition = { role_id: 8, company_id };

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
          first_name: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          last_name: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          mobile: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          email: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          address: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          gst_no: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          adhar_no: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          pancard_no: {
            [Op.like]: `%${search}%`,
          },
        },
        {
          username: {
            [Op.like]: `%${search}%`,
          },
        },
      ],
    };
  }
  let order = [[sortOn, sortOrder]];
  const accountantUserList = await userService.getAllUsers(
    condition,
    { page, pageSize },
    order
  );

  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { accountantUserList },
        "Accountant fetch successfully"
      )
    );
});

const getUserListingForPermission = catchAsync(async (req, res) => {
  const { page, pageSize, company_id } = req.query;

  const condition = {
    company_id,
    role_id: { [Op.in]: [2, 8, 10, 11, 12, 13] },
    is_active: 1,
  };
  const userList = await userService.getAllUsers(condition, { page, pageSize });

  res
    .status(200)
    .json(new ApiResponse(200, { userList }, "user fetch successfully"));
});

const getAllUsersList = catchAsync(async (req, res) => {
  const { page, pageSize, company_id, search } = req.query;
  if (search === "") {
    res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { userList: { rows: [], count: 0 } },
          "user fetch successfully"
        )
      );
  }
  const condition = {
    username: { [Op.like]: `%${search}%` },
    company_id,
    role_id: { [Op.ne]: [1, 6] },
    is_active: 1,
  };

  const userList = await userService.getAllUsers(condition, { page, pageSize });
  res
    .status(200)
    .json(new ApiResponse(200, { userList }, "user fetch successfully"));
});

const getUsers = catchAsync(async (req, res) => {
  let { page, pageSize, company_id, search, sortOn, sortOrder } = req.query;
  let condition = {
    company_id,
    is_active: 1
  }

  if (search) {
    condition[Op.or] = [
      {
        username: {
          [Op.like]: `%${search}%`,
        }
      },
      {
        mobile : {
          [Op.like]: `%${search}%`,
        }
      }
    ]
  }

  sortOn = sortOn ? sortOn : "id"
  sortOrder = sortOrder ? sortOrder : "DESC"

  let order = [['id', 'DESC']];

  let query = {
    where: condition
  }

  const userList = await userService.getUserList(pagination({...query, order},{ page, pageSize }));
  const count = await userService.countUsers(query)

  return res.status(200).json(new ApiResponse(200, { userList, count }, "User fetch successfully"))
})

const addFoldingMendingDetail = async (req, res, t) => {
  try {
    const user_id = req.userDetail.id;

    const foldingMendingDetail = await models.folding_mending_user_details.create({
      user_id,
      ...req.body,
      company_id : req.userDetail.company_id,
      created_by : req.user.id,
      is_folding : +(req.userDetail.role_id) === 13 ? 1 : 0
    }, { transaction: t });

    return { foldingMendingDetail };
  } catch (error) {
    throw error;
  }
};

const updateFoldingMendingUser = async (req, res, t) => {
  try {
    const user_id = req.userDetail.id;
    const foldingMendingDetail = await models.folding_mending_user_details.update({
      ...req.body,
      is_folding : Number(req.userDetail.role_id) === 13 ? 1 : 0
    }, {
      where: { user_id },
      transaction: t
    });

    return { foldingMendingDetail };
  } catch (error) {
    throw error;
  }
}


const getExtraUsers = catchAsync(async (req, res) => {
  const { page, pageSize, company_id, search, role_id, is_active } = req.query;
   
  const condition = {
    company_id,
  };


  if(is_active){
    condition.is_active = is_active
  }

  if(role_id){
    condition.role_id = role_id
  }else{
    condition.role_id = { [Op.in]: [10, 11, 12, 13] }
  }
  
  if (search) {
    condition[Op.or] = [
      {
        username: {
          [Op.like]: `%${search}%`,
        }
      },
      {
        mobile : {
          [Op.like]: `%${search}%`,
        }
      }
    ]
  }
   
  const query = {
    where: condition,
    include : [
      { model : models.folding_mending_user_details }
    ],
    order: [['id', 'DESC']]
  }

  const userList = await models.users.findAll(pagination(query, { page, pageSize }))
  const count = await models.users.count(query)

  res
    .status(200)
    .json(new ApiResponse(200, { userList, count }, "user fetch successfully"));
});

const getExtraUserById = catchAsync(async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json(new ApiResponse(400, null, "User ID is required"));
  }

  const user = await models.users.findOne({
    where: { id },
    include: [
      { model: models.folding_mending_user_details }
    ]
  });

  if (!user) {
    return res.status(404).json(new ApiResponse(404, null, "User not found"));
  }

  res
    .status(200)
    .json(new ApiResponse(200, user, "User fetched successfully"));
});

module.exports = {
  createRoleBaseUsers,
  updateRoleBaseUsers,
  getCollectionUserById,
  getCollectionUsers,
  getAccountantUsers,
  getAccountantUserById,
  getUserListingForPermission,
  getAllUsersList,
  getUsers,
  getExtraUsers,
  getExtraUserById
};



//  