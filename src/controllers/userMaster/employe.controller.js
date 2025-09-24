const { userService, employeService } = require("../../services");
const ApiError = require("../../utils/apiError");
const { ApiResponse } = require("../../utils/apiResponse");
const catchAsync = require("../../utils/catchAsync");
const models = require('../../models');
const { Op } = require("sequelize");
const permissionController  = require("../permission.controller");
const Joi = require("joi");
const { rest } = require("lodash");

const getEmployerById =  catchAsync(async (req,res) => {
    const employe_id = req.params.id
    let broker = await userService.findOneUser({
        where: { id: employe_id, role_id: 6 },
        include: [
            {
                model : models.employers, include : [{
                model : models.companies
            },{ model : models.employee_types }]},
        ],
      });

    if(!broker){
        throw new ApiError(404, "broker not found")
    }

    res.status(200).json(new ApiResponse(200, {user : broker}, "supervisor fetch successfully"))
})

const getEmployers = catchAsync(async (req,res) => {
    let { page , pageSize,search, company_id , salary_type , status, sortOn, sortOrder,shift, attendance_date } = req.query 
    // const company_id = req.query.company_id
    let condition = { 
        role_id : 6,
        root_user_id : {[Op.eq] : null}
    }
    let employeeCondition = {};
    let campaignCondition = {};
    if(company_id){
        campaignCondition.id = company_id 
    }
    if(salary_type){
      employeeCondition.salary_type = salary_type
    }
    if(status){
        condition.is_active = +status
    }

    if(shift){
        employeeCondition.shift = shift
    }

    if(sortOn && sortOrder){
        sortOn = sortOn
        sortOrder = sortOrder
    }else{
        sortOn = "id"
        sortOrder = "DESC"
    }
    if(search){
        condition[Op.or] = {
            [Op.or]: [{
                first_name: {
                    [Op.like]:  `%${search}%`,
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
                }
            }
            ]
            
        }
    }
    let order = [[sortOn, sortOrder]]
    let attendanceCondition = {};

    if(attendance_date){
        const startOfDay = new Date(attendance_date); 
        const endOfDay = new Date(attendance_date);
        endOfDay.setUTCHours(23, 59, 59, 999);
        attendanceCondition.createdAt = {
            [Op.between]: [startOfDay, endOfDay]
        }
    }
    const empoloyeeList = await employeService.getAllEmployee(condition,employeeCondition,campaignCondition,{page ,pageSize},order, attendanceCondition)


    res.status(200).json(new ApiResponse(200, {empoloyeeList}, "Empoloyee fetch successfully"))
})

const getEmployeeTypeList = catchAsync(async (req,res) => {
    const employeeTypeList = await employeService.getEmployeeTypeList()
    res.status(200).json(new ApiResponse(200, {employeeTypeList}, "employee type fetch successfully"))
})

const createEmployeeType = catchAsync(async (req,res) => {
    let { employee_type, salary_type } = req.body
    if(!salary_type?.length){
        salary_type = ['attendance', 'monthly', 'on production']
    }
    const employeeTypeList = await employeService.createEmployeeType({ employee_type,salary_type })
    res.status(200).json(new ApiResponse(200, {employeeTypeList}, "employee type create successfully"))
})


const createMachineRateDiff = catchAsync(async (req,res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    const permission = await permissionController.checkPermissionGranted({
        user_id,
        company_id,
        sub_module: "machine-rate-diff",
        opration: "create"
    })
    if(!permission){
        throw new ApiError(401, "Permission Denied")        
    }

    const schema = Joi.object({
        rate : Joi.number().integer().positive().required(),
        machine_no : Joi.number().integer().positive().required(),
        machine_name : Joi.string().required()
    })

    const arraySchema = Joi.array().items(schema)

    const { error, value } = arraySchema.validate(req.body)

    if (error) {
        throw new ApiError(400, error)
    }
   
    const machine = await models.machines.findOne({where : {machine_name : value[0].machine_name, company_id}})

    if(machine.no_of_machines < value.length){
        throw new ApiError(404, "machine not found")
    }
    const employeeTypeList = await models.machine_wise_rate_difference.bulkCreate(value.map((item) => ({...item, created_by : user_id, company_id})))

    res.locals.message = "machine rate diff create successfully"
    res.status(200).json(new ApiResponse(200, {employeeTypeList}, "machine rate diff create successfully"))
})

const createAttandance = catchAsync(async (req,res) => {
   const user_id = req.user.id
   const company_id = req.query.company_id

   const permission = await permissionController.checkPermissionGranted({
       user_id,
       company_id,
       sub_module: "attandance",
       opration: "create"
   })
   if(!permission){
       throw new ApiError(401, "Permission Denied")        
   }

   const schema = Joi.object({
    user_id : Joi.number().integer().positive().required(),
    createdAt : Joi.date().required(),
    present : Joi.boolean().optional().allow(null),
    present_count : Joi.number().integer().optional().allow(null),
    hours : Joi.number().integer().positive().optional().allow(null),
    shift : Joi.string().optional().valid('day', 'night').allow(null),
    is_over_time : Joi.boolean().optional().allow(null),
   })

   const {value, error} = schema.validate(req.body)
   if (error) {
       throw new ApiError(400, error)
   }

   const transaction = await models.sequelize.transaction()

   await models.user_attendances.destroy({
    where : {
        user_id : value.user_id,
        createdAt : value.createdAt,
        company_id
    },
    transaction
   })

   const attandance = await models.user_attendances.create({...value, company_id, created_by : user_id}, {
    transaction
   })

   await transaction.commit()

   res.locals.message = "attandance create successfully"
   res.status(200).json(new ApiResponse(200, {attandance}, "attandance create successfully"))
})


const getAttandanceCounts = catchAsync(async (req,res) => {

    const startOfDay = new Date(req.query.date); 
    const endOfDay = new Date(req.query.date);
    endOfDay.setUTCHours(23, 59, 59, 999);


    let employeeConition = {}
    if(req.query.salary_type){
        employeeConition = {
            salary_type : req.query.salary_type
        }
    }
     
    
    const presentCount = await models.user_attendances.count({
        where : {
            company_id : req.query.company_id,
            createdAt : {
                [Op.between]: [startOfDay, endOfDay]
            },
            present : true,
            present_count : 1
        },
        include : [
            {
                model : models.employers,
                where : employeeConition,
                required : true
            }
        ]
    })

    const absentCount = await models.user_attendances.count({
        where : {
            company_id : req.query.company_id,
            createdAt : {
                [Op.between]: [startOfDay, endOfDay]
            },
            present : false,
            present_count : 0
        },
        include : [
            {
                model : models.employers,
                where : employeeConition,
                required : true
            }
        ]
    })

    const overTimeCount = await models.user_attendances.count({
        where : {
            company_id : req.query.company_id,
            createdAt : {
                [Op.between]: [startOfDay, endOfDay]
            },
            is_over_time : true,
            present : true
        },
        include : [
            {
                model : models.employers,
                where : employeeConition,
                required : true
            }
        ]
    })

    const doubleShiftCount = await models.user_attendances.count({
        where : {
            company_id : req.query.company_id,
            createdAt : {
                [Op.between]: [startOfDay, endOfDay]
            },
            present : true,
            present_count : 2
        },
        include : [
            {
                model : models.employers,
                where : employeeConition,
                required : true
            }
        ]
    })

    const oneAndHalfShiftCount = await models.user_attendances.count({
        where : {
            company_id : req.query.company_id,
            createdAt : {
                [Op.between]: [startOfDay, endOfDay]
            },
            present : true,
            present_count : 1.5
        },
        include : [
            {
                model : models.employers,
                where : employeeConition,
                required : true
            }
        ]
    })

    const halfDayShiftCount = await models.user_attendances.count({
        where : {
            company_id : req.query.company_id,
            createdAt : {
                [Op.between]: [startOfDay, endOfDay]
            },
            present : true,
            present_count : 0.5
        },
        include : [
            {
                model : models.employers,
                where : employeeConition,
                required : true
            }
        ]
    })

    res.status(200).json(new ApiResponse(200, {presentCount, absentCount, overTimeCount, doubleShiftCount, oneAndHalfShiftCount, halfDayShiftCount}, "attandance Counts fetch successfully"))
})

module.exports = {
    getEmployers,    
    getEmployerById,
    getEmployeeTypeList,
    createEmployeeType,
    createMachineRateDiff,
    createAttandance,
    getAttandanceCounts
}