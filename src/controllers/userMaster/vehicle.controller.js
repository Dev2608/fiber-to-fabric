const catchAsync = require("../../utils/catchAsync")
const models = require('../../models')
const { ApiResponse } = require("../../utils/apiResponse")
const { user_role } = require("../../constants/user_role")
const pagination = require("../../utils/pagination")
const { Op } = require("sequelize")
const { userService, supplierService, vehicleService } = require("../../services")
const ApiError = require("../../utils/apiError")
const { createDateRange } = require("../../utils/fromAndToParser")
const { vehicleDeliveryList } = require("../../services/userMaster/vehicle.service")

const getVehicleById = catchAsync(async (req,res) => {
    const vehicle_user_id = req.params.id
    
    const vehicle = await userService.findOneUser({
       where  : {id : vehicle_user_id},
       include : [{
        model : models.vehicles,
        required : true
       }]
    })
    if(!vehicle){
        throw new ApiError(404, "broker not found")
    }

    res.status(200).json(new ApiResponse(200, {user : vehicle}, "supervisor fetch successfully"))
    
})

const getVehicles = catchAsync(async (req,res) => {
    let { page , pageSize,search, sortOn, sortOrder} = req.query 
    const company_id = req.query.company_id
    let condition = { role_id : 9,company_id}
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
    const vehicleList = await vehicleService.getAllvehicles(condition, {page ,pageSize},order)

    res.status(200).json(new ApiResponse(200, {vehicleList}, "supervisor fetch successfully"))
})

const getDeliveryList = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    let { page, pageSize,vehicle_id, from, to, type } = req.query

    let rows = await vehicleDeliveryList({
        company_id, user_id, vehicle_id, from, to
    })
    if (type) {
        rows = report.filter((item) => {
          if (["job", "purchase/trading", "taka(inhouse)"].includes(type)) {
            return item.sale_challan_types.includes(type);
          }
          return item.model === type;
        });
      }

    let row = rows.slice(page * pageSize, (page + 1) * pageSize)

    res.status(200).json(new ApiResponse(200, { row,  model : ['sale_challans', 'job_beam_sent', 'job_yarn_sent', 'sale_challan_return'] }, "supervisor fetch successfully"))
})

const updateDelivery = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    const schema = Joi.object({
        model : Joi.string().required(),
        challan_id : Joi.number().required(),
        delivery_date : Joi.date().required(),
        metadata : Joi.string().allow('')
    })

    const { error, value } = schema.validate(req.body)

    await models[value.model].update({
        delivery_date : value.delivery_date,
        is_delivery : true,
        metadata : value.metadata
    }, {
        where : {
            id : value.challan_id
        }
    })
     
    res.locals.message = 'Delivery updated successfully : ' + value.model.replace(/_/g, ' ');
    res.status(200).json(new ApiResponse(200, { rows }, "supervisor fetch successfully"))
})


const vehicleDeliveryChallanList = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    const {vehicle_id, from, to, is_delivery} = req.query

    const condition = {
        company_id
    }

    if(vehicle_id){
        condition.vehicle_id = vehicle_id
    }

    if(from && to){
        condition.createdAt = createDateRange(from, to)
    }

    if(+is_delivery){
        condition.is_delivery = is_delivery
    }

    // yarn sale list 
    const yarn_sale = await models.yarn_sales.findAll({
        attributes : {
            include : [
                [models.sequelize.literal("'yarn_sales'"),  'model']
            ]
        },
        where : condition,
        include : [{
            model :  models.users,
            as : "vehicle"
        }]
    })

    // job work list
    const job_work = await models.job_works.findAll({
        attributes : {
            include : [
                [models.sequelize.literal("'job_works'"),  'model']
            ]
        },
        where : condition,
        include : [{
            model :  models.users,
            as : "vehicle",
            include : [{
                model : models.vehicles
            }]
        }]
    })

    // beam_sale list 
     const beam_sale = await models.beam_sale.findAll({
        attributes : {
            include : [
                [models.sequelize.literal("'beam_sale'"),  'model']
            ]
        },
        where : condition,
        include : [{
            model :  models.users,
            as : "vehicle",
            include : [{
                model : models.vehicles
            }]
        }]
    })

    // sale challan list 
    const sale_challan = await models.sale_challans.findAll({
        attributes : {
            include : [
                [models.sequelize.literal("'sale_challans'"),  'model']
            ]
        },
        where : condition,
        include : [{
            model :  models.users,
            as : "vehicle",
            include : [{
                model : models.vehicles
            }]
        }]
    })

    // beam sent list 
    const beam_sent = await models.job_beam_sent.findAll({
        attributes : {
            include : [
                [models.sequelize.literal("'job_beam_sent'"),  'model']
            ]
        },
        where : condition,
        include : [{
            model :  models.users,
            as : "vehicle",
            include : [{
                model : models.vehicles
            }]
        }]
    })

    // yarn sent list
    const yarn_sent = await models.job_yarn_sent.findAll({
        attributes : {
            include : [
                [models.sequelize.literal("'job_yarn_sent'"),  'model']
            ]
        },
        where : condition,
        include : [{
            model :  models.users,
            as : "vehicle",
            include : [{
                model : models.vehicles
            }]
        }]
    })

    const result = [...yarn_sale, ...job_work, ...beam_sale, ...sale_challan, ...beam_sent, ...yarn_sent]
    
    res.status(200).json(new ApiResponse(200, { result }, "supervisor fetch successfully"))
})


module.exports = {
    getVehicleById,
    getVehicles,
    getDeliveryList,
    updateDelivery,
    vehicleDeliveryChallanList
}