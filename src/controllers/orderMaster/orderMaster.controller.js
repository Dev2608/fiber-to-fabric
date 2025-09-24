const Joi = require("joi");
const catchAsync = require("../../utils/catchAsync");
const { machineService, orderMasterService, userService, yarnStockCompanyService, companyService, qualityMasterService, accountService } = require("../../services");
const { ApiResponse } = require("../../utils/apiResponse");
const ApiError = require("../../utils/apiError");
const models = require("../../models");
const permissionController = require('../permission.controller');
const { user_role, user_role_id } = require("../../constants/user_role");
const pagination = require("../../utils/pagination");
const { findOneInhouseQuality } = require("../../services/qualityMatser/qualitymaster.service");
const { Op, where } = require("sequelize");
const { getPaymentStatementVoucherNo } = require("../../services/company.service");
const { createDateRange } = require("../../utils/fromAndToParser");
const { BEAM_CARD_STATUS } = require("../../constants/vars");
const { calculateFinalNetAmount } = require("../../utils/billAmountCalculation");
const { includes } = require("lodash");
const { raw } = require("body-parser");

const createYarnOrder = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const user_id = req.user.id
    const isPermission = await permissionController.checkPermissionGranted({
        sub_module: 'yarn-order', opration: "create", user_id, company_id
    })
    if (!isPermission && req.user.role_id != 1) {
        throw new ApiError(403, "you dont have permission to create yarn order")
    }
    const t = await models.sequelize.transaction();

    const yarnOrderSchema = Joi.object({
        order_type: Joi.string().required(),
        order_date: Joi.date().required(),
        yarn_stock_company_id: Joi.number().integer().required(),
        supplier_name: Joi.string().required(),
        lot_no: Joi.string().allow(null).required(),
        rate: Joi.number().precision(2).allow(null).required(),
        freight: Joi.number().precision(2).allow(null).required(),
        credit_days: Joi.number().integer().allow(null).required(),
        yarn_grade: Joi.string().allow(null).required(),
        approx_amount: Joi.number().precision(2).allow(null).required(),
        remark: Joi.string().allow(null).required(),
        quantity: Joi.number().precision(2).allow(null).required(),
        delivered_quantity: Joi.number().precision(2).required(),
        pending_quantity: Joi.number().precision(2).required(),
        approx_cartoon: Joi.number().integer().required(),
        delivered_cartoon: Joi.number().integer().required(),
        pending_cartoon: Joi.number().integer().required(),
        pending_kg: Joi.number().precision(2).optional().default(0),
        status: Joi.string().valid("PENDING", "FINISHED", "CANCELED", "DELIVERED").optional().default("PENDING"),
    })

    const { value, error } = yarnOrderSchema.validate(req.body);

    if (error) {
        throw new ApiError(401, error)
    }

    if (!orderMasterService.validateOrderDetails(value)) {
        throw new ApiError(401, "Order details not valid")
    }

    if (value.supplier_id) {
        const user = await userService.findOneUser({
            where: {
                id: value.supplier_id, role_id: user_role_id["supplier"]
            }
        })

        if (!user) {
            throw new ApiError(404, "Supplier not found")
        }
    }

    if (value.yarn_stock_company_id) {
        const yarnStockCompany = yarnStockCompanyService.findOneYarnCompany({
            where: {
                id: value.yarn_stock_company_id, company_id
            }
        })
        if (!yarnStockCompany) {
            throw new ApiError(404, "Yarn stock company not found")
        }
    }

    const totalOrders = await models.yarn_orders.findOne({
        where : {
            company_id
        },
        order : [
            ['id', 'DESC']
        ]
    })
    
    let order_no = 1
    if(totalOrders){
        order_no = totalOrders.order_no + 1
    }

    const yarnOrder = await orderMasterService.createYarnOrder({ ...value, company_id, created_by: user_id, order_no }, t)
    await t.commit();
    res.locals.message = 'Yarn order created successfully';
    res.status(200).json(new ApiResponse(200, { yarnOrder }, "Yarn order created successfully"))
})

const updateYarnOrder = catchAsync(async (req, res) => {
    const order_id = req.params.id; // Get the order_id from request params
    const company_id = req.query.company_id;
    const user_id = req.user.id;

    // Check if the user has permission to update yarn orders
    const isPermission = await permissionController.checkPermissionGranted({
        sub_module: 'yarn-order',
        opration: "update",
        user_id,
        company_id
    });
    if (!isPermission && req.user.role_id != 1) {
        throw new ApiError(403, "You don't have permission to update yarn orders");
    }

    // Start transaction
    const t = await models.sequelize.transaction();

    // Define the schema for validating request body
    const yarnOrderSchema = Joi.object({
        lot_no: Joi.string().allow(null).required(),
        rate: Joi.number().precision(2).allow(null).required(),
        order_date: Joi.date().allow(null).required(),
        freight: Joi.number().precision(2).allow(null).required(),
        credit_days: Joi.number().integer().allow(null).required(),
        yarn_grade: Joi.string().allow(null).required(),
        approx_amount: Joi.number().precision(2).allow(null).required(),
        remark: Joi.string().allow(null).required(),
        quantity: Joi.number().precision(2).allow(null).required(),
        delivered_quantity: Joi.number().precision(2).required(),
        pending_quantity: Joi.number().precision(2).required(),
        approx_cartoon: Joi.number().integer().required(),
        delivered_cartoon: Joi.number().integer().required(),
        pending_cartoon: Joi.number().integer().required(),
        pending_kg: Joi.number().precision(2).required(),
        status: Joi.string().valid("PENDING", "FINISHED", "CANCELED", "DELIVERED").optional().default("PENDING"),
    });

    // Validate the request body
    const { value, error } = yarnOrderSchema.validate(req.body);
    if (error) {
        throw new ApiError(401, error);
    }

    // Validate order details
    if (!orderMasterService.validateOrderDetails(value)) {
        throw new ApiError(401, "Order details are not valid");
    }


    // Update the yarn order
    const updatedYarnOrder = await orderMasterService.updateYarnOrder(value, { where: { id: order_id } }, t);

    // Commit transaction
    await t.commit();

    res.locals.message = 'Yarn order updated successfully';
    res.status(200).json(new ApiResponse(200, { yarnOrder: updatedYarnOrder }, "Yarn order updated successfully"));
});

const getYarnOrderList = catchAsync(async (req, res) => {
    let user_id = req.user.id;
    let company_id = req.query.company_id
    let { page, pageSize, search, sortOn, sortOrder, order_status, yarn_company_id, yarn_company_name, order_no, supplier_name } = req.query
    const isPermission = await permissionController.checkPermissionGranted({
        sub_module: 'yarn-order',
        opration: "read",
        user_id,  
        company_id
    })
    if (!isPermission && req.user.role_id != 1) {
        throw new ApiError(403, "You don't have permission to read yarn orders");
    }

    let condition =  req.condition ||{ company_id }
    let yarnCompanyCondition = {}
    let userCondition = {}

    if (order_status) {
        condition.status = order_status
    }

    if(supplier_name){
        condition.supplier_name = supplier_name
    }

    if (yarn_company_id) {
        yarnCompanyCondition.id = yarn_company_id
    }

    if (yarn_company_name) {
        yarnCompanyCondition.yarn_company_name = yarn_company_name
    }

    if (order_no) {
        condition.order_no = order_no
    }

    if (sortOn && sortOrder) {
        sortOn = sortOn
        sortOrder = sortOrder
    } else {
        sortOn = "id"
        sortOrder = "DESC"
    }

    const query = {
        where: condition,
        attributes: {
            include: [
                // Use a Sequelize literal to determine the has_advance_payment flag
                [
                    models.Sequelize.literal(`
                        (
                            SELECT COUNT(*)
                            FROM yarn_order_advances AS yoa
                            WHERE yoa.yarn_order_id = yarn_orders.id
                        )
                    `),
                    'has_advance_payment_count'
                ]
            ]
        },
        include: [
            {
                model: models.yarn_stock_company,
                where: yarnCompanyCondition,
                required: true
            },
            {
                model: models.companies,
                required: true
            },
        ]
    }

    const yarnOrderList = await orderMasterService.findAllYarnOrder(pagination(
        {
            ...query,
            order: [[sortOn, sortOrder]]
        }, { page, pageSize }))

    const totalOrders = await orderMasterService.countYarnOrder(query)

    const total_quantity = yarnOrderList.reduce((acc, yarnOrder) => acc + yarnOrder.quantity, 0);
    const total_delivered_quantity = yarnOrderList.reduce((acc, yarnOrder) => acc + yarnOrder.delivered_quantity, 0);
    const total_pending_quantity = yarnOrderList.reduce((acc, yarnOrder) => acc + yarnOrder.pending_quantity, 0);
    const total_approxAmount = yarnOrderList.reduce((acc, yarnOrder) => acc + yarnOrder.approx_amount, 0);

    res.status(200).json(new ApiResponse(200, { yarnOrderList: { rows: yarnOrderList, count: totalOrders }, total_quantity, total_delivered_quantity, total_pending_quantity, total_approxAmount }, "success"))

})

const getYarnOrderById = catchAsync(async (req, res) => {
    let user_id = req.user.id;
    let company_id = req.query.company_id
    const isPermission = await permissionController.checkPermissionGranted({
        sub_module: 'yarn-order',
        opration: "read",
        user_id,
        company_id
    });
    if (!isPermission && req.user.role_id != 1) {
        throw new ApiError(403, "You don't have permission to read yarn orders");
    }
    const order_id = req.params.id

    const yarnOrder = await orderMasterService.findOneYarnOrder({
        where: {
            id: order_id,
            company_id
        },
        include: [
            {
                model: models.yarn_stock_company,
                required: false
            },
            {
                model: models.users,
                required: false,
                include: [
                    {
                        model: models.supplier,
                        required: true
                    }
                ]
            },
            {
                model: models.companies,
                required: false
            }
        ]
    })
    res.status(200).json(new ApiResponse(200, { yarnOrder }, "success"))
})

const deleteYarnOrder = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    const is_finished=  req.query.is_finished
    const isPermission = await permissionController.checkPermissionGranted({
        sub_module: 'yarn-order',
        opration: "delete",
        user_id,
        company_id
    })



    const status = is_finished ? "complete" : "cancel"

    if (!isPermission && req.user.role_id != 1) {
        throw new ApiError(403, "You don't have permission to delete yarn orders");
    }

    const order_id = req.params.id
    // const deletedYarnOrder = await orderMasterService.updateGrayOrder({
    //     status
    // },{
    //     where: {
    //         id: order_id
    //     }
    // })


    await models.yarn_orders.destroy({
        where: {
            id: order_id
        }
    })

    res.locals.message = 'Yarn order deleted successfully';
    res.status(200).json(new ApiResponse(200, {}, "Yarn order deleted successfully"))
})


//  yarn order adavances
const createYarnOrderAdvance = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    const isPermission = await permissionController.checkPermissionGranted({
        sub_module: 'yarn-order',
        opration: "create",
        user_id,
        company_id
    })
    if (!isPermission && req.user.role_id != 1) {
        throw new ApiError(403, "You don't have permission to create yarn order Adavance");
    }

    const t = await models.sequelize.transaction();

    const order_id = req.params.id

    const yarnOrderAdvanceSchema = Joi.object({
        bank_id: Joi.number().integer().allow(null),
        supplier_id: Joi.number().integer().allow(null),
        cheque_no: Joi.string().allow(null),
        advance_amount: Joi.number().precision(2).allow(null),
        remaining_amount: Joi.number().precision(2).allow(null),
        status: Joi.string().valid('PENDING', 'APPROVED', 'REJECTED', 'COMPLETED').default('PENDING')
    });

    let { value, error } = yarnOrderAdvanceSchema.validate(req.body);

    if (error) {
        throw new ApiError(401, error)
    }

    
    let yarnOrder = await orderMasterService.findOneYarnOrder({
        where: {
            id: order_id
        }
    })

    if (value.supplier_id) {
        let user = await userService.findOneUser({
            where: {
                id: value.supplier_id, role_id: user_role_id["supplier"]
            }
        })

        if (!user) {
            throw new ApiError(401, "Supplier not found")
        }
    }

    const yarnOrderAdvance = await orderMasterService.createYarnOrderAdvance({
        ...value,
        yarn_order_id: order_id,
        created_by: user_id,
        company_id
    }, t)



    let nextVoucherNo = await getPaymentStatementVoucherNo( company_id )
    await models.passbook_audit.create({
        is_withdraw : true,
        company_bank_id : value.bank_id,
        cheque_no : value.cheque_no,
        amount : value.advance_amount,
        remarks : "Yarn order advance :order no" + yarnOrder?.order_no,
        voucher_no : nextVoucherNo,
        company_id,
        created_by : user_id,
        particular_type : "yarn_order_advance",
    }, {
        transaction : t
    })

    await models.company_bank_details.update({
        balance : models.sequelize.literal(`balance - ${value.advance_amount}`) 
    }, {
        where : {
            id : value.bank_id
        },
        transaction : t
    })

    res.locals.message = 'Yarn order advance created successfully';

    // Commit transaction
    await t.commit();
    res.status(200).json(new ApiResponse(200, { yarnOrderAdvance }, "Yarn order advance created successfully"));

})

const getYarnOrderAdvancesList = catchAsync(async (req, res) => {
    let { page, pageSize, company_id, sortOn, sortOrder } = req.query
    const user_id = req.user.id
    const isPermission = await permissionController.checkPermissionGranted({
        sub_module: 'yarn-order',
        opration: "read",
        user_id,
        company_id
    })
    if (!isPermission && req.user.role_id != 1) {
        throw new ApiError(403, "You don't have permission to read yarn order Adavance");
    }
    if (sortOn && sortOrder) {
        sortOn = sortOn
    } else {
        sortOn = 'createdAt'
        sortOrder = 'DESC'
    }
    const yarnOrderAdvances = await orderMasterService.findAllYarnOrderAdvances({
        where: {
            yarn_order_id: req.params.id
        },
        order: [[sortOn, sortOrder]],
        include: [
            {
                model: models.companies
            },
            {
                model: models.users,
                as: 'supplier'
            },
            {
                model: models.company_bank_details
            }
        ]
    }, {
        page,
        pageSize
    })

    const total_amount = yarnOrderAdvances.rows.reduce((total, item) => total + Number(item.advance_amount), 0);
    const remaining_amount = yarnOrderAdvances.rows.reduce((total, item) => total + Number(item.remaining_amount), 0);
    res.status(200).json(new ApiResponse(200, { yarnOrderAdvances, total_amount, remaining_amount }, "success"))
})


// size beam orders
const createSizeBeamOrder = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    if (req.user.role_id != 1) {
        const isPermission = await permissionController.checkPermissionGranted({
            sub_module: 'size-beam-order',
            opration: "create",
            user_id,
            company_id
        })
        if (!isPermission) {
            throw new ApiError(403, "You don't have permission to create size beam order");
        }
    }


    const t = await models.sequelize.transaction();

    const sizeBeamOrderSchema = Joi.object({
        order_date: Joi.date().allow(null),
        machine_type: Joi.string().allow(null),
        supplier_id: Joi.number().integer().allow(null),
        supplier_company: Joi.string().allow(null),
        yarn_stock_company_id: Joi.number().integer().allow(null),
        purchased_to_company_id: Joi.number().integer().allow(null),
        rate_per_kg: Joi.number().precision(2).allow(null),
        credit_day: Joi.number().integer().allow(null),
        order_no : Joi.string().allow(null),
    }).unknown(true);

    const { value, error } = sizeBeamOrderSchema.validate(req.body);

    const orderDetailSchema = Joi.array().items(
        Joi.object({
            ends_or_tars: Joi.number().required(),
            tpm: Joi.number().required(),
            grade: Joi.string().required(),
            meters: Joi.number().required(),
            pano: Joi.number().required(),
            remark: Joi.string().allow(null),
        })
    );

    const { value: orderDetail, error: orderDetailError } = orderDetailSchema.validate(req.body.order_details);


    if (orderDetailError) {
        throw new ApiError(401, orderDetailError)
    }

    if (error) {
        throw new ApiError(401, error)
    }

    const existOrderNo = await models.size_beam_orders.findOne({
        where: {
            order_no: value.order_no,
            company_id
        }
    })

    if (existOrderNo) {
        throw new ApiError(401, "Order no already exist")
    }

    if (value.supplier_id) {
        let supplier = await userService.findOneUser({
            where: {
                id: value.supplier_id, role_id: user_role_id["supplier"]
            }
        })

        if (!supplier) {
            throw new ApiError(401, "Supplier not found")
        }
    }

    if (value.purchased_to_company_id) {
        let company = await companyService.findOneCompany({
            where: {
                id: value.purchased_to_company_id
            }
        })
        if (!company) {
            throw new ApiError(401, "Company not found")
        }
    }

    if (value.yarn_stock_company_id) {
        let YarnCompany = await yarnStockCompanyService.findOneYarnCompany({
            where: {
                id: value.yarn_stock_company_id
            }
        })
    }

    const totalMeters = orderDetail.reduce((accumulator, currentValue) => {
        console.log(accumulator, currentValue.meters)
        return accumulator + currentValue.meters;
      }, 0);

    const sizeBeamOrder = await orderMasterService.createSizeBeamOrder({
        ...value, created_by: user_id, company_id, pending_meter : totalMeters
    }, t)

    // create order details 
    const orderDetails = []
    const numberOfBeamInCompany = await orderMasterService.countSizeBeamOrder({ where: { company_id }, include: [{ model: models.size_beam_order_details }] })

    let BeamNo = numberOfBeamInCompany + 1
    for (const item of orderDetail) {
        item.beam_no = `PBN-${BeamNo}`
        BeamNo += 1
        const res = await orderMasterService.createSizeBeamOrderDetails({
            ...item, order_no: sizeBeamOrder.order_no, size_beam_order_id: sizeBeamOrder.id
        }, t)

        orderDetails.push(res)
    }

    await t.commit();
    res.locals.message = "Size beam order created successfully"
    res.status(200).json(new ApiResponse(200, { ...sizeBeamOrder.dataValues, size_beam_order_details: orderDetails }, "Size beam order created successfully"))
})

const updateSizeBeamOrder = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    if (req.user.role_id != 1) {
        const isPermission = await permissionController.checkPermissionGranted({
            sub_module: 'size-beam-order',
            opration: "update",
            user_id,
            company_id
        })
        if (isPermission) {
            throw new ApiError(403, "You don't have permission to update size beam order");
        }
    }

    const t = await models.sequelize.transaction();
    const sizeBeamOrderSchema = Joi.object({
        order_date: Joi.date().optional(),
        machine_type: Joi.string().optional(),
        supplier_id: Joi.number().integer().optional(),
        supplier_company: Joi.string().optional(),
        yarn_stock_company_id: Joi.number().integer().optional(),
        purchased_to_company_id: Joi.number().integer().optional(),
        rate_per_kg: Joi.number().precision(2).optional(),
        credit_day: Joi.number().integer().optional(),
    }).unknown(true);

    const { value, error } = sizeBeamOrderSchema.validate(req.body);

    if (error) {
        throw new ApiError(401, error)
    }

    if (value.supplier_id) {
        let supplier = await userService.findOneUser({
            where: {
                id: value.supplier_id, role_id: user_role_id["supplier"]
            }
        })

        if (!supplier) {
            throw new ApiError(401, "Supplier not found")
        }
    }

    if (value.purchased_to_company_id) {
        let company = await companyService.findOneCompany({
            where: {
                id: value.purchased_to_company_id
            }
        })
        if (!company) {
            throw new ApiError(401, "Company not found")
        }
    }

    if (value.yarn_stock_company_id) {
        let YarnCompany = await yarnStockCompanyService.findOneYarnCompany({
            where: {
                id: value.yarn_stock_company_id
            }
        })
    }

    const beamOrder = await orderMasterService.findOneSizeBeamOrder({
        where: {
            id: +req.params.id
        }
    })

    if (!beamOrder) {
        throw new ApiError(401, "Beam order not found")
    }

    const sizeBeamOrder = await orderMasterService.updateSizeBeamOrder({
        ...value, created_by: user_id
    }, { where: { id: +req.params.id } }, t)

    if (!value.order_details) {
        await t.commit();
        return res.status(200).json(new ApiResponse(200, { beamOrder }, "success"))
    }

    const orderDetailSchema = Joi.array().items(
        Joi.object({
            ends_or_tars: Joi.number().required(),
            tpm: Joi.number().required(),
            grade: Joi.string().required(),
            meters: Joi.number().required(),
            pano: Joi.number().required(),
            remark: Joi.string().allow(null),
        })
    );

    const { value: orderDetail, error: orderDetailError } = orderDetailSchema.validate(req.body.order_details);

    const totalMeters = orderDetail.reduce((accumulator, currentValue) => {
        return accumulator + Number(currentValue.meters);
      }, 0);

     await orderMasterService.updateSizeBeamOrder({
        pending_meter : totalMeters 
    }, { where: { id: +req.params.id } }, t)

    // create order details 
    const orderDetails = []
    await orderMasterService.deleteSizeBeamOrderDetails({ where: { size_beam_order_id: sizeBeamOrder.dataValues.id } }, t)
    for (const item of orderDetail) {

        const {id,...rest} = item
        const res = await orderMasterService.createSizeBeamOrderDetails({
            ...rest, order_no: sizeBeamOrder.dataValues.order_no, size_beam_order_id: sizeBeamOrder.dataValues.id
        }, t)

        orderDetails.push(res)
    }

    await t.commit();
    res.locals.message = "Size beam order updated successfully"
    res.status(200).json(new ApiResponse(200, { ...sizeBeamOrder.dataValues, size_beam_order_details: orderDetails }, "Size beam order updated successfully"))
})

const getSizeBeamOrderList = catchAsync(async (req, res) => {
    // const user_id = req.user.id
    const company_id = req.query.company_id
    const { page, pageSize, search, fromDate, toDate, sortOn, sortOrder, status, supplier_id, machine_name } = req.query


    let condition =  req.condition

    if (fromDate && toDate) {
        condition.createdAt = createDateRange(fromDate, toDate)
    }

    if(supplier_id){
        condition.supplier_id = supplier_id
    }

    if(status){
        condition.status = status
    }

    if(machine_name){
        condition.machine_type = machine_name
    }

    let order = [['order_date', 'DESC']]
    if (sortOn && sortOrder) {
        order = [[sortOn, sortOrder]]
    }
    if (sortOn === 'total_pipe') {
        order = [[models.Sequelize.literal(`(SELECT COUNT(*) FROM size_beam_order_details WHERE size_beam_order_details.size_beam_order_id = size_beam_orders.id)`), sortOrder]]
    }

    const SizeBeamOrderList = await orderMasterService.getSizeBeamOrderList(pagination(
        {
            where: condition,
            attributes: {
                include: [
                    [models.Sequelize.literal(`(SELECT COUNT(*) FROM size_beam_order_details WHERE size_beam_order_details.size_beam_order_id = size_beam_orders.id AND size_beam_order_details.deletedAt IS NULL)`), 'total_pipe'],
                    [models.Sequelize.literal(`(SELECT SUM(meters) FROM size_beam_order_details WHERE size_beam_order_details.size_beam_order_id = size_beam_orders.id AND size_beam_order_details.deletedAt IS NULL)`), 'total_meters']
                ]
            },
            include: [
                {
                    model: models.size_beam_order_details,
                },
                {
                    model: models.companies,
                },
                {
                    model: models.yarn_stock_company,
                },
                {
                    model : models.supplier,
                    include: { model: models.users }
                }
            ],
            order
        }
        , { page, pageSize }))


    const count = await orderMasterService.countSizeBeamOrder({
        where: condition
    })

    res.status(200).json(new ApiResponse(200, { SizeBeamOrderList, count }, "success"))
})

const getSizeBeamOrderById = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    const beamOrder = await orderMasterService.findOneSizeBeamOrder({
        where: {
            id: +req.params.id
        },
        include: [
            {
                model: models.size_beam_order_details,
            },
            {
                model : models.supplier
            },
            {
                model: models.yarn_stock_company
            }
        ]
    })

    if (!beamOrder) {
        throw new ApiError(401, "Beam order not found")
    }

    return res.status(200).json(new ApiResponse(200, beamOrder, "success"))
})

const deleteSizeBeamOrder = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    const is_finish = req.query.is_finish
    const isPermission = await permissionController.checkPermissionGranted({
        sub_module: 'size-beam-order',
        opration: "delete",
        user_id,
        company_id
    })
    if (!isPermission) {
        throw new ApiError(403, "You don't have permission to delete size beam order");
    }

    const t = await models.sequelize.transaction();

    const sizeBeamOrder = await orderMasterService.findOneSizeBeamOrder({
        where: {
            id: +req.params.id
        }
    })

    if (!sizeBeamOrder) {
        throw new ApiError(401, "Beam order not found")
    }


    if(+is_finish){
        await models.size_beam_orders.update({ status : "FINISHED" }, { where: { id: +req.params.id } }, {transaction : t})
    }else{
        await orderMasterService.deleteSizeBeamOrderDetails({ where: { size_beam_order_id: sizeBeamOrder.dataValues.id } }, t)
        await orderMasterService.deleteSizeBeamOrder({ where: { id: +req.params.id } }, t)
    }
    await t.commit();
    res.locals.message = "Size beam order deleted successfully"
    return res.status(200).json(new ApiResponse(200, sizeBeamOrder, "Size beam order deleted successfully"))
})


const getLastSizeBeamOrderNo = catchAsync(async (req, res) => {
    const lastSizeBeamOrderNo = await models.size_beam_orders.findOne({
        where: {
            company_id: req.query.company_id
        }, 
        attributes: ["order_no"],
        order: [["id", "DESC"]]
    })
    res.status(200).json(new ApiResponse(200, lastSizeBeamOrderNo.order_no, "success"))
})

const yarnOrderNoList = catchAsync(async (req, res) => {
    const { yarn_company_id } = req.params
    const yarnOrderList = await orderMasterService.findAllYarnOrder({
        attributes: ["order_no", "id"],
        where: {
            yarn_stock_company_id: yarn_company_id,
            company_id: req.query.company_id
        }
    })
    res.status(200).json(new ApiResponse(200, yarnOrderList, "success"))
})


const createGrayOrder = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    const isPermission = await permissionController.checkPermissionGranted({
        sub_module: 'gray-order', opration: 'create', user_id, company_id
    })

    if (!isPermission) {
        throw new ApiError(401, "Permission Denied")
    }

    const t = await models.sequelize.transaction();


    const grayOrderSchema = Joi.object({
        machine_name: Joi.string().required(),
        order_type: Joi.string().valid('taka(inhouse)', 'purchase/trading', 'job').required(),
        broker_id: Joi.number().integer().required(),
        party_id: Joi.number().optional().allow(null),
        quality_id: Joi.number().integer().required(),
        order_date: Joi.date().iso().required(),
        notes: Joi.string().required(),
        party_notes: Joi.string().required(),
        order_count_in: Joi.string().valid('taka', 'meter', 'lot').required(),
        weight: Joi.number().required(),
        total_taka: Joi.number().required(),
        rate: Joi.number().required(),
        total_amount: Joi.number().required(),
        total_lot: Joi.number().required(),
        total_meter: Joi.number().required(),
        amount: Joi.number().required(),
        credit_days: Joi.number().integer().required(),
        delivered_taka: Joi.number().required(),
        delivered_meter: Joi.number().required(),
        pending_taka: Joi.number().required(),
        pending_meter: Joi.number().required(),
        supplier_name : Joi.string().optional().allow(null),
        discount : Joi.number().optional().allow(null),
    });

    const { error: errorGrayOrder, value } = grayOrderSchema.validate(req.body)

    if (errorGrayOrder) {
        throw new ApiError(401, errorGrayOrder)
    }

    const existGrayOrder = await orderMasterService.countAllGrayOrder({ where: { company_id } })
    value.order_no = existGrayOrder + 1

    if (value.broker_id) {
        const broker = await userService.findOneUser({ where: { id: value.broker_id, role_id: user_role_id["broker"] } })
        if (!broker) {
            throw new ApiError(401, "Broker not found")
        }
    }

    if (value.party_id) {
        const party = await userService.findOneUser({ where: { id: value.party_id, role_id: user_role_id["party"] } })
        if (!party) {
            throw new ApiError(401, "Party not found")
        }
    }

    if (value.quality_id) {
        const quality = await qualityMasterService.findOneInhouseQuality({ where: { id: value.quality_id } })
        if (!quality) {
            throw new ApiError(401, "Quality not found")
        }
    }

    const grayOrder = await orderMasterService.createGrayOrder({ ...value, company_id, created_by: user_id }, t)
    await t.commit();

    res.locals.message = "Gray order created successfully"
    return res.status(200).json(new ApiResponse(200, { grayOrder }, "Gray order created successfully"))
})

const updateGrayOrder = catchAsync(async (req, res) => {
    const user_id = req.user.id;
    const company_id = req.query.company_id;

    const isPermission = await permissionController.checkPermissionGranted({
        sub_module: 'gray-order', opration: 'update', user_id, company_id
    });

    if (!isPermission) {
        throw new ApiError(401, "Permission Denied");
    }

    const t = await models.sequelize.transaction();

    const grayOrderSchema = Joi.object({
        machine_name: Joi.string(),
        order_type: Joi.string().valid('taka(inhouse)', 'purchase/trading', 'job'),
        // broker_id: Joi.number().integer().positive(),
        // party_id: Joi.number().integer().positive(),
        // quality_id: Joi.number().integer().positive(),
        order_date: Joi.date().iso(),
        notes: Joi.string(),
        party_notes: Joi.string(),
        order_count_in: Joi.string().valid('taka', 'meter', 'lot'),
        weight: Joi.number().positive(),
        total_taka: Joi.number().positive(),
        rate: Joi.number().positive(),
        total_amount: Joi.number().positive(),
        total_lot: Joi.number().positive(),
        total_meter: Joi.number().positive(),
        amount: Joi.number().allow(null),
        credit_days: Joi.number().integer().positive(),
        delivered_taka: Joi.number(),
        delivered_meter: Joi.number(),
        pending_taka: Joi.number().positive(),
        pending_meter: Joi.number().positive(),
        discount : Joi.number().allow(null),
    });

    const { error: errorGrayOrder, value } = grayOrderSchema.validate(req.body);

    if (errorGrayOrder) {
        throw new ApiError(401, errorGrayOrder);
    }

    if (value.broker_id) {
        const broker = await userService.findOneUser({ where: { id: value.broker_id, role_id: user_role_id["broker"], company_id } });
        if (!broker) {
            throw new ApiError(401, "Broker not found");
        }
    }

    if (value.party_id) {
        const party = await userService.findOneUser({ where: { id: value.party_id, role_id: user_role_id["party"], company_id } });
        if (!party) {
            throw new ApiError(401, "Party not found");
        }
    }

    if (value.quality_id) {
        const quality = await qualityMasterService.findOneInhouseQuality({ where: { id: value.quality_id, company_id } });
        if (!quality) {
            throw new ApiError(401, "Quality not found");
        }
    }

    const grayOrder = await orderMasterService.updateGrayOrder(value, { where: { id: req.params.id } }, t);
    await t.commit();

    res.locals.message = "Gray order updated successfully";
    return res.status(200).json(new ApiResponse(200, { grayOrder }, "Gray order updated successfully"));
})

const getGrayOrderList = catchAsync(async (req, res) => {
    let { page, pageSize, sortOn, sortOrder, machine_name, order_type,status, quality_id, party_id, broker_id, company_id, supplier_name } = req.query

    if(!page) page = 0
    if(!pageSize) pageSize = 999999

    let condition =  req.condition


    if(status) {
        condition.status = status
    }else{
        condition.status = 'pending'
    }
    sortOn = sortOn ? sortOn : 'id'
    sortOrder = sortOrder ? sortOrder : 'DESC'
    if (machine_name) {
        condition.machine_name = machine_name
    }

    if(supplier_name){
        condition.supplier_name = supplier_name
    }

    if (order_type) {
        condition.order_type = order_type
    }

    if (quality_id) {
        condition.quality_id = quality_id
    }

    if (party_id) {
        condition.party_id = party_id
    }

    if (broker_id) {
        condition.broker_id = broker_id
    }

    console.log(condition)

    const query = {
        where: condition,
        include: [
            {
                model: models.users,
                as: 'broker',
                required: false,
            },
            {
                model: models.users,
                as: 'party',
                required: false,
                include: [
                    {
                        model: models.parties,
                        required: true
                    }
                ]
            },
            {
                model: models.inhouse_quality,
                required: false
            }
        ]
    }
    let order = [[sortOn, sortOrder]]
    const rows = await orderMasterService.findAllGrayOrder({ ...query, order })
    const count = await orderMasterService.countAllGrayOrder(query)

    let startIndex = page * pageSize
    let lastIndex = startIndex + pageSize
    let row = rows.slice(startIndex, lastIndex)

    let pendingTaka = 0
    let pendingMeter = 0
    let deliveredTaka = 0
    let deliveredMeter = 0
    for (let i = 0; i < rows.length; i++) {
        pendingTaka += rows[i].pending_taka
        pendingMeter += rows[i].pending_meter
        deliveredTaka += rows[i].delivered_taka
        deliveredMeter += rows[i].delivered_meter
    }

    let result = []
    for(let order of row){
        switch(order.order_type){
            case "taka(inhouse)":
                const saleChallanDetail = await models.sale_challan_details.findAll({
                    where : {
                        is_returned : true 
                    },
                    include : [{
                        model : models.sale_challans,
                        where : {
                            gray_order_id : order.id , company_id
                        }
                    }]
                })

                const sumOfMeterAndTaka = saleChallanDetail.reduce((acc, cur) => {
                    return {
                        meter : acc.meter + cur.meter,
                        taka : acc.taka + 1
                    }
                }, {meter : 0, taka : 0})

                order.dataValues.returnData = sumOfMeterAndTaka
                break;
            case "purchase/trading":
                const purchaseTakaDetail = await models.purchase_challan_detail.findAll({
                    where : {
                        is_returned : true 
                    },
                    include : [{
                        model : models.purchase_taka_challan,
                        where : {
                            gray_order_id : order.id, company_id
                        }
                    }]
                })

                const sumOfMeterAndTakaPurchase = purchaseTakaDetail.reduce((acc, cur) => {
                    return {
                        meter : acc.meter + cur.meter,
                        taka : acc.taka + 1
                    }
                }, {meter : 0, taka : 0})
                order.dataValues.returnData = sumOfMeterAndTakaPurchase
                break;
            default:
                break;
        }

        result.push(order)
    }

    return res.status(200).json(new ApiResponse(200, { row : result, count, pendingTaka, pendingMeter, deliveredTaka, deliveredMeter }, "Gray order found successfully"))
})

const getGrayOrderById = catchAsync(async (req, res) => {
    const order_id = req.params.id
    const company_id = req.query.company_id

    const condition = { company_id, id: order_id }

    const order = await orderMasterService.findOneGrayOrder({
        where: condition,
        include: [
            {
                model: models.users,
                as: 'broker'
            },
            {
                model: models.users,
                as: 'party',
                include: [
                    {
                        model: models.parties,
                        required: true
                    }
                ]
            },
            {
                model: models.inhouse_quality,
            }
        ]
    })

    if (!order) {
        throw new ApiError(401, "Gray order not found")
    }

    let challanReport = null
    switch(order.order_type){
        case 'taka(inhouse)':
            challanReport = await models.sale_challans.findOne({where : {gray_order_id : order.id , company_id}})
            break
        case 'purchase/trading':
            challanReport = await models.purchase_taka_challan.findOne({where : {gray_order_id : order.id , company_id}})
            break
        case 'job':
            challanReport = await models.job_taka_challan.findOne({where : {gray_order_id : order.id , company_id}})
            break
    }

    return res.status(200).json(new ApiResponse(200, { order, is_order_used : challanReport ? true : false }, "Gray order found successfully"))
})

const deleteGrayOrder = catchAsync(async (req, res) => {
    const order_id = req.params.id
    const user_id = req.user.id
    const company_id = req.query.company_id
    const is_finished = +req.query.is_finished

    const permission = await permissionController.checkPermissionGranted({
        sub_module: 'gray-order', opration: 'delete', user_id, company_id
    })

    if (!permission) {
        throw new ApiError(401, "Permission Denied")
    }
    
    const order = await orderMasterService.findOneGrayOrder({ where: { id: order_id, company_id } })

    if (!order) {
        throw new ApiError(404, "Gray order not found")
    }

    const total_taka = order.total_taka
    const total_meter = order.total_meter

    const payload = {}

    if(is_finished){
        payload.delivered_taka = total_taka
        payload.delivered_meter = total_meter
        payload.pending_taka = 0
        payload.pending_meter = 0
    }

    const deleteQuality = await orderMasterService.updateGrayOrder({
        status : +is_finished ? 'complete' : 'cancel', 
        ...payload
    },{ where: { id: order_id, company_id } })

    

    // await models.gray_orders.destroy({
    //     where : {
    //         id : order_id,
    //         company_id
    //     }
    // })
    res.locals.message = `Gray order ${is_finished ? 'complete' : 'cancel'} successfully`
    return res.status(200).json(new ApiResponse(200, {}, `Gray order ${is_finished ? 'complete' : 'cancel'} successfully`))
})

const createReciveSizeBeamOrder = catchAsync(async (req, res) => {
    const t = await models.sequelize.transaction()
    const user_id = req.user.id
    const company_id = req.query.company_id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "recive-size-beam-order",
        opration: "create",
        user_id,
        company_id
    })

    if (!permission) {
        throw new ApiError(401, "Permission Denied");
    }

    const receiveSchema = Joi.object({
        size_beam_order_id: Joi.number().integer().allow(null),
        quality_id: Joi.number().integer().allow(null),
        supplier_id: Joi.number().integer().allow(null),
        challan_no: Joi.string().allow(null),
        beam_type: Joi.string().allow(null).valid('pasarela(primary)', 'non pasarela (primary)', 'non pasarela (secondary)'),
        receive_date: Joi.date().allow(null),
        total_meter: Joi.number().integer().allow(null),
        pending_meter : Joi.number().integer().allow(null),
        remaining_meter: Joi.number().integer().allow(null),
        machine_name: Joi.string().allow(null),
        is_beam_stock_added : Joi.boolean().allow(null),
        beam_details: Joi.array().items(
            Joi.object({
                size_beam_order_detail_id : Joi.number().integer().required(),
                ends_or_tars: Joi.number().required(),
                tpm: Joi.number().required(),
                grade: Joi.string().required(),
                meters: Joi.number().required(),
                pano: Joi.number().required(),
                remark: Joi.string().allow('').optional(),
                beam_no: Joi.string().required(),
                supplier_beam_no: Joi.string().allow('').required(),
                taka: Joi.number().required(),
                net_weight: Joi.number().required(),
            })
        )
    })

    const { error, value } = receiveSchema.validate(req.body)

    if (error) {
        throw new ApiError(400, error)
    }

    if(value. beam_type === 'non-pasarela(primary)'){
        value.beam_type = 'non pasarela (primary)'
    }

    if(value. beam_type === 'non-pasarela(secondary)'){
        value.beam_type = 'non pasarela (secondary)'
    }

    const existBeamRecvice = await models.receive_size_beam.findOne({ where: { size_beam_order_id: value.size_beam_order_id, company_id } })
     
    if(existBeamRecvice){
        throw new ApiError(400, "Receive beam already exist")
    }

    const isOrderFinished = await orderMasterService.findOneSizeBeamOrder({ where: { id: value.size_beam_order_id, company_id, status : "FINISHED" } })

    if(isOrderFinished){
        throw new ApiError(400, "Beam order is finished")
    }

    if(value.challan_no){
        if(await models.receive_size_beam.findOne({ where: { challan_no: value.challan_no, company_id } })) {
            throw new ApiError(400, "Challan no already exist")
        }
    }
    
    // const numberOfBeamInCompany = await orderMasterService.countSizeBeamOrder({ where: { company_id, id : value.size_beam_order_id }, include: [{ model: models.size_beam_order_details }] })

    // if(numberOfBeamInCompany !== value.beam_details.length) {
    //     throw new ApiError(400, "receive beam details not match with size beam order")
    // }
    let sizeBeamOrder;
    if(value.size_beam_order_id) {
         sizeBeamOrder = await orderMasterService.findOneSizeBeamOrder({ where: { id: value.size_beam_order_id, company_id, status : {[Op.ne] : "FINISHED"} } })

        if(!sizeBeamOrder) {
            throw new ApiError(400, "Size beam order not found")
        }
    }

    if(value.quality_id) {
        const quality = await qualityMasterService.findOneInhouseQuality({ where: { id: value.quality_id, company_id } })

        if(!quality) {
            throw new ApiError(400, "Quality not found")
        }
    }

    if(value.supplier_id) {
        const supplier = await userService.findOneUser({ where: { id: value.supplier_id, company_id } })

        if(!supplier) {
            throw new ApiError(400, "Supplier not found")
        }
    }

    const receive = await orderMasterService.createReciveSizeBeamOrder({...value, company_id, created_by: user_id}, t)

    const orderDetails = []
    let total_meter = 0
    for (const item of value.beam_details) {
        total_meter =  total_meter + item.meters
        
        const res = await orderMasterService.createReciveSizeBeamDetails({
            ...item, receive_size_beam_id : receive.id, is_beam_stock_added : value.is_beam_stock_added
        }, t)

        await models.size_beam_order_details.update({ is_received : true }, { where : { id : item.size_beam_order_detail_id } }, { transaction : t})
        
        
            await models.loaded_beams.create({
                machine_name : value.machine_name,
                quality_id : value.quality_id,
                pbn_id : res.id,
                created_by : user_id,
                company_id : company_id,
                is_beam_stock_added : value.is_beam_stock_added,
                status : value.beam_type == "pasarela(primary)" ? "pasarela" : "non-pasarela",
                is_secondary : value.beam_type == "non pasarela (secondary)" ? true : false
              },{transaction : t})
        
    
        orderDetails.push(res)
    }
   let orderObject = {
    pending_meter : sizeBeamOrder.pending_meter - total_meter
   }

   orderObject.status = "FINISHED"
   // in online textile the order got finished in event pending meter become 0 or more then 0;
//    if(orderObject.pending_meter <= 0) {
//    }
    await orderMasterService.updateSizeBeamOrder(orderObject, {where : { id : value.size_beam_order_id }}, t)
    await t.commit();
    res.locals.message = 'Recive size beam order created successfully'
    res.status(200).json(new ApiResponse(200, { receive, beam_details : orderDetails }, "Recive size beam order created successfully"))
})

const updateReciveSizeBeamOrder = catchAsync(async (req, res) => {
    const t = await models.sequelize.transaction()
    const user_id = req.user.id
    const company_id = req.query.company_id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "recive-size-beam-order",
        opration: "update",
        user_id,
        company_id
    })

    if (!permission) {
        throw new ApiError(401, "Permission Denied");
    }

    const receiveSchema = Joi.object({
        size_beam_order_id: Joi.number().integer().optional().allow(null),
        quality_id: Joi.number().integer().optional().allow(null),
        supplier_id: Joi.number().integer().optional().allow(null),
        challan_no: Joi.string().optional().allow(null),
        beam_type: Joi.string().optional().allow(null),
        receive_date: Joi.date().optional().allow(null),
        total_meter: Joi.number().integer().optional().allow(null),
        remaining_meter: Joi.number().integer().optional().allow(null),
        machine_name: Joi.string().optional().allow(null),
        is_beam_stock_added : Joi.boolean().optional().allow(null),
        beam_details: Joi.array().items(
            Joi.object({
                size_beam_order_detail_id : Joi.number().integer().required(),
                ends_or_tars: Joi.number().required(),
                tpm: Joi.number().required(),
                grade: Joi.string().required(),
                meters: Joi.number().required(),
                pano: Joi.number().required(),  
                remark: Joi.string().allow('').optional(),
                beam_no: Joi.string().required(),
                supplier_beam_no: Joi.string().allow('').required(),
                taka: Joi.number().required(),
                net_weight: Joi.number().required(),
                id : Joi.number().integer().optional().allow(null)
            })
        ).optional().allow(null),
        deleted_beam_detail_ids : Joi.array().items(Joi.number().integer()).optional().allow(null)
    })

    const { error, value } = receiveSchema.validate(req.body)

    if (error) {
        throw new ApiError(400, error)
    }
    
    let beamRecive = await orderMasterService.getOneReciveSizeBeamOrder({ where: { id: req.params.id, company_id } })
    const numberOfBeamInCompany = await orderMasterService.countSizeBeamOrder({ where: { company_id, id : value.size_beam_order_id }, include: [{ model: models.size_beam_order_details }] })
  
    
    let orderCondition = {}
    if(value.size_beam_order_id) {
        orderCondition = { id: value.size_beam_order_id, company_id }
    }else{
        orderCondition = { id : beamRecive.size_beam_order_id ,company_id }
    }

    const sizeBeamOrder = await orderMasterService.findOneSizeBeamOrder({ where: orderCondition })

    if(!sizeBeamOrder) {
            throw new ApiError(400, "Size beam order not found")
    }

    if(value.quality_id) {
        const quality = await qualityMasterService.findOneInhouseQuality({ where: { id: value.quality_id, company_id } })

        if(!quality) {
            throw new ApiError(400, "Quality not found")
        }
    }

    if(value.supplier_id) {
        const supplier = await userService.findOneUser({ where: { id: value.supplier_id, company_id } })

        if(!supplier) {
            throw new ApiError(400, "Supplier not found")
        }
    }

    const receive = await orderMasterService.updateReciveSizeBeamOrder({...value}, { where: { id: req.params.id } }, t)

    const orderDetails = []
    if(value.beam_details) {
        const receiveSizeBeamDetails = await models.recieve_size_beam_details.findAll({
          where: {
            receive_size_beam_id: receive.id,
          }
        })

        await models.size_beam_order_details.update({ is_received : false }, {where : { id : {[Op.in] : value.deleted_beam_detail_ids }}}, {transaction : t})
        await models.loaded_beams.destroy({ where : { pbn_id : {[Op.in] : value.deleted_beam_detail_ids } } }, { transaction : t })
        await orderMasterService.deleteReciveSizeBeamDetails({ where: { id: { [Op.in]: value.deleted_beam_detail_ids} } }, t)
        let total_meter = 0
        for (const item of value.beam_details) {
            total_meter += item.meters
            await models.size_beam_order_details.update({ is_received : true }, { where : { id : item.size_beam_order_detail_id } }, { transaction : t})
            let res;
            if(!item.id){
                res = await orderMasterService.createReciveSizeBeamDetails({
                    ...item, receive_size_beam_id : receive.id,
                }, t)


                await models.loaded_beams.create({
                    machine_name : receive.machine_name,
                    quality_id : receive.quality_id,
                    pbn_id : res.id,
                    created_by : receive.created_by,
                    company_id : receive.company_id,
                    is_beam_stock_added : value.is_beam_stock_added,
                    status : receive.beam_type == "pasarela(primary)" ? "pasarela" : "non-pasarela",
                    is_secondary : receive.beam_type == "non pasarela (secondary)" ? true : false
                  },{transaction : t})

            }else if(item.id){
                let {id, ...rest} = item
                if(Object(value).hasOwnProperty("is_beam_stock_added")) {
                    await models.loaded_beams.update({ is_beam_stock_added : value.is_beam_stock_added }, { where : { pbn_id : id } }, { transaction : t })
                }
                res = await models.recieve_size_beam_details.update({
                    ...rest, receive_size_beam_id : receive.id,
                }, { where: { id } }, {transaction : t})
            }else{
                console.log("error")
            }
            orderDetails.push(res)
        }
        let orderObject = {
            pending_meter : value.remaining_meter
           }
        
           orderObject.status = "FINISHED"

        await orderMasterService.updateSizeBeamOrder(orderObject, {where : orderCondition }, t)
    }
    await t.commit();
    res.locals.message = 'Recive size beam order update successfully'
    res.status(200).json(new ApiResponse(200, { receive, beam_details : orderDetails }, "Recive size beam order update successfully"))
})

const getReciveSizeBeamOrderList = catchAsync(async (req, res) => {
    let {page ,toDate,fromDate,pageSize , sortOn , sortOrder , machine_name , quality_id , supplier_id, supplier_name , beam_type , status, bill_id} = req.query

    let condition = req.condition
    let supplierCondition = {}
    let beam_bill_condition = {}
    if(machine_name) {
        condition.machine_name = { [Op.like]: `%${machine_name}%` }
    }

    if(bill_id){
        beam_bill_condition.id = bill_id
    }

    if(quality_id){
        condition.quality_id = quality_id
    }

    if(fromDate && toDate){
        condition.createdAt = createDateRange(fromDate, toDate)
    }

    if(supplier_id){
        condition.supplier_id = supplier_id
    }

    if(supplier_name){
        supplierCondition.supplier_name = supplier_name
    }

    if(beam_type){
        condition.beam_type = beam_type
    }

    if(status){
        condition.bill_status = status
    }

    sortOn = sortOn ? sortOn : "id"
    sortOrder = sortOrder ? sortOrder : "DESC"
    let order = [ [sortOn, sortOrder] ]

    let query = {
      where: condition,
      include: [
        {
          model: models.users,
          as: "supplier",
          required: true,
          include: {
            model: models.supplier,
            where: supplierCondition,
            required: supplier_name ? true : false,
          },
        },
        { 
            model: models.size_beam_orders,
            include : [{
                model : models.size_beam_order_details
            }]
         },
        { model: models.inhouse_quality },
        { 
            model: models.recieve_size_beam_details,
            attributes: {
                include: [
                  [
                    models.sequelize.literal(`
                      (SELECT lb.id
                       FROM loaded_beams lb
                       WHERE lb.pbn_id = recieve_size_beam_details.id AND lb.status IN ('running', 'primary(advance)')
                       LIMIT 1)
                    `),
                    'loaded_beam_id',
                  ],
                ],
              },
        },
        {
          model: models.receive_size_beam_bill,
          where : beam_bill_condition,
          required: status === "completed" || bill_id ? true : false,
        },
      ],
      distinct: true,
    };
    const row = await orderMasterService.getReciveSizeBeamOrderList({...query, order})
    const count = await orderMasterService.countReciveSizeBeamOrder(query)

    let startIndex = page  * pageSize
    let endIndex = startIndex + pageSize
    
    const { totalBeam, totalMeter, totalTaka } = row.reduce((totals, receiveBeam) => {
        if (receiveBeam?.recieve_size_beam_details) {
          totals.totalBeam += receiveBeam.recieve_size_beam_details.length;
          receiveBeam.recieve_size_beam_details.forEach(item => {
            totals.totalMeter += Number(item.meters) || 0;
            totals.totalTaka += Number(item.taka) || 0;
          });
        }
        return totals;
      }, { totalBeam: 0, totalMeter: 0, totalTaka: 0 });

    const rows = row.slice(startIndex, endIndex)

    return res.status(200).json(new ApiResponse(200, {rows, count, totalTaka, totalMeter, totalBeam}, "Recive size beam order fetch successfully"))
})

const getReciveSizeBeamOrderById = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const receive_id = req.params.id
    const company_id = req.query.company_id
   
    const data = await orderMasterService.getOneReciveSizeBeamOrder(
        { where: { id: receive_id, company_id },
        include: [
            {   
                attributes : {
                    include : [
                        [models.Sequelize.literal(`(
                            SELECT EXISTS (
                                SELECT 1 
                                FROM loaded_beams 
                                WHERE loaded_beams.pbn_id = recieve_size_beam_details.id
                                  AND (loaded_beams.status = 'running' OR loaded_beams.status = 'primary(advance)') 
                            )
                        )`), "is_running"]]
                },
                model: models.recieve_size_beam_details 
            },
            { model: models.users, as : "supplier",include: { model: models.supplier } },
            { model : models.size_beam_orders, 
                include : [{
                    model : models.size_beam_order_details
                }]
             },
            { model: models.inhouse_quality }
        ] 
     })

     if(!data) {
         throw new ApiError(404, "Recive size beam order not found")
     }

    res.status(200).json(new ApiResponse(200, data, "Recive size beam order fetch successfully"))
})

const deleteReciveSizeBeamOrder = catchAsync(async (req, res) => {
    const t = await models.sequelize.transaction()
    const user_id = req.user.id
    const company_id = req.query.company_id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "recive-size-beam-order",
        opration: "delete",
        user_id,
        company_id
    })

    if (!permission) {
        throw new ApiError(401, "Permission Denied");
    }

    const receive = await orderMasterService.getOneReciveSizeBeamOrder({ where: { id: req.params.id } }, t)
    const receiveDetail = await orderMasterService.getReciveSizeBeamDetails({ where: { receive_size_beam_id: req.params.id } }, t)
    const sizeBeamOrder = await models.size_beam_orders.findOne({
        attributes: [
            [models.Sequelize.literal(`(SELECT SUM(meters) FROM size_beam_order_details WHERE size_beam_order_details.size_beam_order_id = size_beam_orders.id AND size_beam_order_details.deletedAt IS NULL)`), 'total_meters']
        ],
        where: { id: receive.size_beam_order_id }
    });
    

      await models.size_beam_order_details.update({ is_received : false }, {where : { id : {[Op.in] : receiveDetail.map(item => item.size_beam_order_detail_id)}}}, {transaction : t})

    const total_meter = sizeBeamOrder.total_meters || 0
    
    const pending_meter = total_meter 
    const orderObject = {
        pending_meter : isNaN(pending_meter) ? 0 : pending_meter 
    }

    
    
    orderObject.status = "PENDING"

    await orderMasterService.deleteReciveSizeBeamDetails({ where: { receive_size_beam_id: req.params.id } }, t)
    await orderMasterService.deleteReciveSizeBeamOrder({ where: { id: req.params.id } }, t)
    await  orderMasterService.updateSizeBeamOrder(orderObject, { where : { id : receive.size_beam_order_id } }, t)
    await models.loaded_beams.destroy({ where: { pbn_id: { [Op.in] : receiveDetail.map(item => item.id)} } }, { transaction: t })
    await t.commit();
    res.locals.message = 'Recive size beam order deleted successfully'
    res.status(200).json(new ApiResponse(200, { receive }, "Recive size beam order deleted successfully"))
})

const getLastReciveSizeBeamOrderNo =  catchAsync(async (req, res) => {
    const beam_type = req.query.beam_type
    if(!beam_type) {
        throw new ApiError(400, "Beam type is required")
    }

    const result = await models.recieve_size_beam_details.findOne({
        include: [
          {
            model: models.receive_size_beam,
            where: {
              beam_type:
                beam_type !== "non pasarela (secondary)"
                  ? { [Op.in]: ["pasarela(primary)", "non pasarela (primary)"] }
                  : beam_type, // Directly assign if the condition is false
              company_id: req.query.company_id, // Move company_id inside the where clause
            },
            required: true,
          },
        ],
        order: [["id", "DESC"]], // Adjust 'createdAt' to your timestamp column
      });
    res.status(200).json(new ApiResponse(200, result ? result.beam_no : null, "Recive size beam order no fetch successfully"))
})

const createReciveSizeBeamOrderReturn = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "recive-size-beam-order-return",
        opration: "create",
        user_id,
        company_id
    })

    if (!permission) {
        throw new ApiError(401, "Permission Denied");
    }


    const receiveSizeBeamReturnSchema = Joi.object({
        size_beam_order_id: Joi.number().integer().positive().allow(null),
        receive_size_beam_id: Joi.number().integer().positive().allow(null),
        receive_size_beam_detail_ids : Joi.array().items(Joi.number().integer().positive()),  
        supplier_id: Joi.number().integer().positive().allow(null),
        beam_type: Joi.string().max(255).allow(null),
        createdAt: Joi.date().allow(null),
      });

    const {value, error} = receiveSizeBeamReturnSchema.validate(req.body)
    if (error) {
        throw new ApiError(400, error)
    }


    const checkIfAlreadyReturn = await models.recieve_size_beam_details.findAll({
        where : {
            id : {
                [Op.in] : value.receive_size_beam_detail_ids
            },
            is_return : true
        }
    })

    if(checkIfAlreadyReturn.length > 0) {
        throw new ApiError(400, "Taka already returned")
    }

    const createReturn = await models.recevice_size_beam_return.create({
        ...value,
        company_id
    })

    const receivce_challan = await models.receive_size_beam.findOne({
        where: {
          id: value.receive_size_beam_id,
          company_id
        },
        include: [
          {
            model: models.users,
            as: "supplier",
            required: true,
            include: {
              model: models.supplier,
            },
          },
          { 
              model: models.size_beam_orders,
              include : [{
                  model : models.size_beam_order_details
              }]
           },
          { model: models.inhouse_quality },
          { 
              model: models.recieve_size_beam_details 
          },
          {
            model: models.receive_size_beam_bill,
          },
        ],
      })
     

    let rate = receivce_challan.receive_size_beam_bill.rate
    let total_taka = 0
    let total_meter = 0
    let total_kg = 0
    for(let detail_id of value.receive_size_beam_detail_ids) {
        await models.recieve_size_beam_details.update({
            recevice_size_beam_return_id : createReturn.id,
            is_return : true
        },{
            where : {
                id : detail_id
            }
        })

        const beam = await models.recieve_size_beam_details.findOne({
            where : {
                id : detail_id
            }
        })
        total_taka += Number(beam.taka)
        total_meter += Number(beam.meters)
        total_kg += Number(beam.net_weight)
    }

     
    let amount = total_kg * rate ; 
    let discount_value = receivce_challan.receive_size_beam_bill.discount_value ; 
    let discount_amount = (+discount_value *  +amount) / 100 ; 
    amount = (+amount - +discount_amount) ; 

    const SGST_value = receivce_challan.receive_size_beam_bill.SGST_value; 
    const CGST_value = receivce_challan.receive_size_beam_bill.CGST_value ; 
    const IGST_value = receivce_challan.receive_size_beam_bill.IGST_value ; 
    const TCS_value = receivce_challan.receive_size_beam_bill.tcs_value ; 
    const TDS_value = receivce_challan.receive_size_beam_bill.tds_value ; 

    let billReturnInfo = calculateFinalNetAmount(
        amount, 
        SGST_value, 
        CGST_value, 
        IGST_value, 
        TCS_value || 0,
        TDS_value || 0 
    )

    // let SGST_amount = (amount * receivce_challan.receive_size_beam_bill.SGST_value) / 100
    // let CGST_amount = (amount * receivce_challan.receive_size_beam_bill.CGST_value) / 100
    // let IGST_amount = (amount * receivce_challan.receive_size_beam_bill.IGST_value) / 100
    // let tcs_amount = (amount * receivce_challan.receive_size_beam_bill.tcs_value) / 100
    // let tds_amount = (amount * receivce_challan.receive_size_beam_bill.tds_value) / 100

    // let net_amount_without_roundoff = amount + SGST_amount + CGST_amount + IGST_amount
    
      // Step 4: Calculate the round-off value
    //   const roundedNetAmount = Math.round(finalNetAmount);
    //   const roundOffValue = (roundedNetAmount - finalNetAmount).toFixed(2); // Difference between rounded and actual amount
    
    // let net_amount = Math.round(net_amount_without_roundoff)

    const debitNoteNumber = await accountService.getLastDebitNoteNumber(company_id);
    const debitNoteDummy = {
        company_id: company_id,
        created_by: user_id,
        supplier_id: value.supplier_id, 
        model: "receive_size_beam_bill",
        bill_id : receivce_challan.receive_size_beam_bill.id,
        debit_note_number: debitNoteNumber,
        debit_note_type: "recive_size_beam_return",
        sale_challan_id: null,
        quality_id: receivce_challan.quality_id,
        gray_order_id: null,
        party_id: null,
        return_id: null,
        total_taka: total_taka,
        total_meter: total_meter,
        discount_value: null,
        discount_amount: null,
        SGST_value: receivce_challan.receive_size_beam_bill.SGST_value,
        SGST_amount: billReturnInfo?.sgstAmount ,
        CGST_value: receivce_challan.receive_size_beam_bill.CGST_value,
        CGST_amount: billReturnInfo?.cgstAmount,
        IGST_value: receivce_challan.receive_size_beam_bill.IGST_value,
        IGST_amount: billReturnInfo?.igstAmount,
        round_off_amount: billReturnInfo?.roundOffValue,
        net_amount: billReturnInfo?.roundedNetAmount,
        net_rate: rate,
        tcs_value: TCS_value || 0,
        tcs_amount: billReturnInfo?.tcsAmount,
        extra_tex_value: TDS_value || 0,
        extra_tex_name: "TDS",
        extra_tex_amount: billReturnInfo?.tdsAmount,
        amount,
        invoice_no : receivce_challan.receive_size_beam_bill.invoice_number,
        recevice_size_beam_return_id : createReturn.id,
        receive_size_beam_id : value.receive_size_beam_id, 
        particular_name: "Receive Size Beam Return",
      };
      
      await models.debit_notes.create(debitNoteDummy);
       
    res.locals.message = 'Recive size beam order return successfully'
    res.status(200).json(new ApiResponse(200, null, "Recive size beam order return successfully"))
})


const createReciveSizeBeamBill = catchAsync(async (req, res) => {
    const t = await models.sequelize.transaction()
    const user_id = req.user.id
    const company_id = req.query.company_id
    const bill_id = req.query.bill_id
    const permission = await permissionController.checkPermissionGranted({
        sub_module: "recive-size-beam-bill",
        opration: "create",
        user_id,
        company_id
    })

    if (!permission) {
        throw new ApiError(401, "Permission Denied");
    }

    const receiveSizeBeamBillSchema = Joi.object({
      receive_size_beam_id: Joi.number().integer().required(),
      invoice_number: Joi.string().required(),
      bill_date: Joi.date().optional(),
      total_kg: Joi.number().required(),
      rate: Joi.number().required(),
      amount: Joi.number().required(),
      discount_value: Joi.number().required(),
      discount_amount: Joi.number().required(),
      freight_value: Joi.number().required(),
      freight_amount: Joi.number().required(),
      SGST_value: Joi.number().required(),
      SGST_amount: Joi.number().required(),
      CGST_value: Joi.number().required(),
      CGST_amount: Joi.number().required(),
      IGST_value: Joi.number().required(),
      IGST_amount: Joi.number().required(),
      round_off: Joi.number().required().allow(0),
      due_date: Joi.date().iso().required(),
      inhouse_quality_id: Joi.number().integer().required(),
      net_amount: Joi.number().required(),
      bill_number: Joi.string().optional(),
      supplier_id: Joi.number().integer().required(),
      challan_no: Joi.string().allow(null),
      total_taka: Joi.number().allow(null),
      total_meter: Joi.number().allow(null),
      tcs_value : Joi.number().allow(null),
      tcs_amount : Joi.number().allow(null),
      tds_value : Joi.number().allow(null),
      tds_amount : Joi.number().allow(null),
    });

      const { value ,error } = receiveSizeBeamBillSchema.validate(req.body);
      
      if(error) {
        throw new ApiError(400, error)
      }


      const existBillForChallan = await models.receive_size_beam_bill.findOne({
        where : {
          receive_size_beam_id : value.receive_size_beam_id
        }
      })

      if(existBillForChallan && !bill_id) {
        throw new ApiError(400, "Bill already exist for this challan")
      }

      const existBill = await models.receive_size_beam_bill.findOne({
        where : {
          invoice_number : value.invoice_number,
          company_id
        }
      })
      
      if(existBill && !bill_id) {
        throw new ApiError(400, "Invoice number already exist")
      }

      if(value.receive_size_beam_id) {
        const receiveSizeBeam = await models.receive_size_beam.findOne({
          where : {
            id : value.receive_size_beam_id,
            company_id
          }
        })
        if(!receiveSizeBeam) {
          throw new ApiError(400, "Invalid receive size beam id")
        }

        value.challan_no = receiveSizeBeam.challan_no
      }

    //   const is_data_correct = await orderMasterService.checkReciveSizeBeamBillData(value)

    //   if(!is_data_correct) {
    //     throw new ApiError(400, "Data is not correct")
    //   }
      
    let receive = null
    if(bill_id){
        await models.receive_size_beam_bill.update({...value, created_by : user_id, company_id}, {
            where : {
                id : bill_id,
                company_id
            },
            transaction : t
        })
        receive = await models.receive_size_beam_bill.findOne({
            where : {
                id : bill_id,
                company_id
            },
            transaction : t
        })
    }else{
          receive = await orderMasterService.createReciveSizeBeamBill({...value, created_by : user_id, company_id}, t)
    }

      await models.receive_size_beam.update({bill_status : "completed"}, {
        where : {
          id : value.receive_size_beam_id,
          company_id
        }
      },{
        transaction : t
    })

      await t.commit();
      res.locals.message = 'Recive size beam bill created successfully'
      res.status(200).json(new ApiResponse(200, { receive }, "Recive size beam bill created successfully"))
})

const getReciveSizeBeamBillList = catchAsync(async (req, res) => {
    let {page=0, pageSize=10, company_id, sortOn, sortOrder , bill_number , supplier_id, supplier_name , quality_id, status, bill_id} = req.query

    let condition =  req.condition
    let supplierCondition = {}
    
    if(bill_id){
        condition.id = bill_id
    }

    if(supplier_name){
        supplierCondition.supplier_name = supplier_name
    }

    if(bill_number) {
        condition.bill_number = bill_number
    }

    if(supplier_id) {
        condition.supplier_id = supplier_id
    }



    if(quality_id) {
        condition.inhouse_quality_id = quality_id
    }

    if(status) {
        condition.status = status
    }
   
    sortOn = sortOn ? sortOn : "id"
    sortOrder = sortOrder ? sortOrder : "DESC"
    let order = [[sortOn, sortOrder]]

    let query = {
        where : condition,
        distinct : true,
        include : [
            { 
                model : models.supplier,
                where : supplierCondition,
                required: supplierCondition.supplier_name ? true : false,
                include : {
                    model : models.users,
                    required: true
                }
             },
             {
                model : models.inhouse_quality,
                required: true
             },
             {
                model : models.receive_size_beam,
                include : {
                    model : models.recieve_size_beam_details
                }
             }
        ]
    }

    const row = await orderMasterService.getReciveSizeBeamBillList(pagination({...query , order}, {page, pageSize}))
    const count = await orderMasterService.getReciveSizeBeamBillListCount(query)

    let startIndex = page * pageSize
    let endIndex = startIndex + pageSize
    let rows = row.slice(startIndex, endIndex)


    let {total_taka, total_meter, total_amount} = row.reduce((totals, curr) => {
        
        totals.total_amount += curr.amount
        
        if(curr.receive_size_beam?.recieve_size_beam_details.length){
            for(let beamOrderDetail of curr.receive_size_beam.recieve_size_beam_details) {
                totals.total_taka += Number(beamOrderDetail.taka)
                totals.total_meter += Number(beamOrderDetail.meters)
            }
        }
        

        return totals
    }, {total_taka : 0, total_meter : 0, total_amount : 0})

    

    res.status(200).json(new ApiResponse(200, { rows, count, total_taka, total_meter, total_amount }, "Recive size beam bill list fetched successfully"))
})

const getReciveSizeBeamBillById = catchAsync(async (req, res) => {
    const receive = await models.receive_size_beam_bill.findOne({
        where : {
            id : req.params.id
        },
        include : [
            { model : models.inhouse_quality },
            { model : models.receive_size_beam },
            { model : models.supplier , include : { model : models.users }},
        ]
    })

    if(!receive) {
        throw new ApiError(400, "Recive size beam bill not found")
    }

    const quantity = receive.total_meter
    const rate = receive.rate
    res.status(200).json(new ApiResponse(200, { receive, quantity, rate }, "Recive size beam bill fetched successfully"))
})

const deleteReciveSizeBeamBill = catchAsync(async (req, res) => {
    const id = req.params.id
    const company_id = req.query.company_id

    let receiveSizeBeamBill = await models.receive_size_beam_bill.findOne({
        where : {
            id, 
            company_id
        }
    })

    if(!receiveSizeBeamBill) {
        throw new ApiError(400, "Recive size beam bill not found")  
    }


    await models.receive_size_beam.update({bill_status : "pending"},{
        where : {
            id : receiveSizeBeamBill.receive_size_beam_id,
            company_id
        }
    })

    await models.receive_size_beam_bill.destroy({
        where : {
            id, 
            company_id
        }
    })

    return res.status(200).json(new ApiResponse(200, {}, "Recive size beam bill deleted successfully"))
})

const getGrayOrderQualityMeters = catchAsync(async (req, res) => {
    const id = req.params.quality_id
    const company_id = req.query.company_id
    
    // i want inhouse taka meters of that quality_id
    let purchaseResult = await models.sequelize.query(`(SELECT SUM(pcd.meter) AS total_in_stock_meter
    FROM purchase_challan_detail pcd
    JOIN purchase_taka_challan ptc ON ptc.id = pcd.taka_challan_id
    WHERE ptc.quality_id = ${id}
    AND pcd.in_stock = 1
    AND pcd.is_returned = 0)`, {type: models.sequelize.QueryTypes.SELECT})
    // i want job taka meters of that quality_id

    let purchase_meters = Number(purchaseResult[0].total_in_stock_meter ?? 0)

    let jobResult = await models.sequelize.query(`(SELECT SUM(jcd.meter) AS total_in_stock_meter
    FROM job_challan_detail jcd
    JOIN job_taka_challan jtc ON jtc.id = jcd.taka_challan_id
    WHERE jtc.quality_id = ${id}
    AND jcd.in_stock = 1)
    `, {type: models.sequelize.QueryTypes.SELECT})


    let job_meters = Number(jobResult[0].total_in_stock_meter ?? 0)

    // i want taka meters of that quality_id
    let inhouseProduction = await models.sequelize.query(`(SELECT SUM(ip.meter) AS total_in_stock_meter FROM inhouse_production ip 
     WHERE ip.quality_id=2 AND ip.is_stock=1)`, {type: models.sequelize.QueryTypes.SELECT})


    let production_meters= Number(inhouseProduction[0].total_in_stock_meter ?? 0)


    // todo : get 7 day production to be compleete 
    let next_week_production_meters = 0

    res.status(200).json(new ApiResponse(200, {purchase_meters, job_meters, production_meters, next_week_production_meters}, "Gray order quality meters fetched successfully"))
})


const createScheduleDelivery = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "schedule-delivery",
        opration: "create",
        user_id,
        company_id
    })

    if (!permission) {
        throw new ApiError(401, "Permission Denied");
    }

    const scheduleGrayOrderDeliveryValidationSchema = Joi.object({
        gray_order_id: Joi.number().integer().positive().required(),
        party_id: Joi.number().integer().positive().required(),
        quality_id : Joi.number().integer().positive().required(),
        delivery_date: Joi.date().required(),
        total_taka: Joi.number().integer().positive().allow(null),
        total_meter: Joi.number().integer().positive().allow(null),
        notes: Joi.string().allow(null),
    });


    const { value, error } = scheduleGrayOrderDeliveryValidationSchema.validate(req.body);

    if (error) {
        throw new ApiError(401, error);
    }

    value.pending_taka = value.total_taka
    value.pending_meter = value.total_meter

    let grayOrder = null ; 

    if(value.gray_order_id){
        grayOrder = await models.gray_orders.findOne({
            where : {
                id : value.gray_order_id,
                company_id
            }
        })
        if(!grayOrder) {
            throw new ApiError(401, "Gray order not found")
        }
    }

    const total_schedule_taka = await models.schedule_gray_order_delivery.sum('total_taka', {
        where: {
            company_id: company_id, 
            gray_order_id: value.gray_order_id, 
            deletedAt: null
        }
    })

    let order_total_taka = grayOrder?.total_taka ; 

    if (((total_schedule_taka || 0) + +value?.total_taka) > +order_total_taka ){
        throw new ApiError(401, "Please, Provide valid schedule delivery taka") ; 
    }   

    // Check schdule delivery date is created or not for current date 
    const checkDelivery = await models.schedule_gray_order_delivery.findOne({
        where :{
            company_id: company_id,
            gray_order_id: value.gray_order_id,
            deletedAt: null, 
            delivery_date: createDateRange(value.delivery_date, value.delivery_date)
        }
    })

    if (checkDelivery){
        throw new ApiError(401, "You already created schedule delivery for this date") ; 
    }

    const scheduleDelivery = await models.schedule_gray_order_delivery.create({
        ...value,
        created_by: user_id,
        company_id
    })
    
    res.status(200).json(new ApiResponse(200, {scheduleDelivery}, "Schedule delivery created successfully"))
})

const updateScheduleDelivery = catchAsync(async (req, res) => {
    const user_id = req.user.id;
    const company_id = req.query.company_id;
    const schedule_delivery_id = req.params.id;

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "schedule-delivery",
        opration: "update",
        user_id,
        company_id,
    });

    if (!permission) {
        throw new ApiError(401, "Permission Denied");
    }

    const scheduleGrayOrderDeliveryValidationSchema = Joi.object({
        gray_order_id: Joi.number().integer().positive().optional(),
        party_id: Joi.number().integer().positive().optional(),
        quality_id: Joi.number().integer().positive().optional(),
        delivery_date: Joi.date().optional(),
        total_taka: Joi.number().integer().positive().allow(null),
        total_meter: Joi.number().integer().positive().allow(null),
        pending_taka: Joi.number().integer().positive().allow(null),
        pending_meter: Joi.number().integer().positive().allow(null),
        notes: Joi.string().allow(null),
    });

    const { value, error } = scheduleGrayOrderDeliveryValidationSchema.validate(req.body);

    if (error) {
        throw new ApiError(400, error.details[0].message);
    }

    const scheduleDelivery = await models.schedule_gray_order_delivery.findOne({
        where: {
            id: schedule_delivery_id,
            company_id,
        },
    });

    if (!scheduleDelivery) {
        throw new ApiError(404, "Schedule delivery not found");
    }

    if (value.gray_order_id) {
        const grayOrder = await models.gray_orders.findOne({
            where: {
                id: value.gray_order_id,
                company_id,
            },
        });
        if (!grayOrder) {
            throw new ApiError(404, "Gray order not found");
        }
    }

    const updatedTotalTaka = value.total_taka !== null ? value.total_taka : scheduleDelivery.total_taka;
    const updatedTotalMeter = value.total_meter !== null ? value.total_meter : scheduleDelivery.total_meter;

    const takaDifference = updatedTotalTaka - scheduleDelivery.total_taka;
    const meterDifference = updatedTotalMeter - scheduleDelivery.total_meter;

    value.pending_taka = value.pending_taka ? value.pending_taka :  scheduleDelivery.pending_taka + takaDifference;
    value.pending_meter = value.pending_meter ? value.pending_meter : scheduleDelivery.pending_meter + meterDifference;

    await scheduleDelivery.update({
        ...value
    });

    res.status(200).json(new ApiResponse(200, { scheduleDelivery }, "Schedule delivery updated successfully"));
});

const deleteScheduleDelivery = catchAsync(async (req, res) => {
    const user_id = req.user.id;
    const company_id = req.query.company_id;
    const schedule_delivery_id = req.params.id;

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "schedule-delivery",
        opration: "delete",
        user_id,
        company_id,
    });

    if (!permission) {
        throw new ApiError(401, "Permission Denied");
    }

    const scheduleDelivery = await models.schedule_gray_order_delivery.findOne({
        where: {
            id: schedule_delivery_id,
            company_id,
        },
    });

    if (!scheduleDelivery) {
        throw new ApiError(404, "Schedule delivery not found");
    }

    await scheduleDelivery.destroy();

    res.status(200).json(new ApiResponse(200, {}, "Schedule delivery deleted successfully"));
});

const getScheduleDeliveryList = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    let {
        page = 0, pageSize = 10, search, order 
    } = req.query

    let order_condition = {}

    if (order){
        order_condition.order_no = order
    }


    let query = {
        where : {
            company_id
        },
        include : [
            {
                model : models.gray_orders,
                required: Object.keys(order_condition).length ? true : false, 
                where: order_condition
            },
            {
                model : models.parties,
                include : [{
                    model : models.users
                }]
            },
            {
                model : models.inhouse_quality
            }
        ]
    }


    const scheduleDeliveryList = await models.schedule_gray_order_delivery.findAll(pagination(query, { page, pageSize }))

    const count = await models.schedule_gray_order_delivery.count(query)
    // const totalResult = await models.schedule_gray_order_delivery.findOne({
    //     attributes: [
    //         [models.sequelize.fn('SUM', models.sequelize.col('schedule_gray_order_delivery.total_taka')), 'total_taka_sum'], 
    //         [models.sequelize.fn('SUM', models.sequelize.col('schedule_gray_order_delivery.total_meter')), 'total_meter_sum']
    //     ], 
    //     where: {
    //         company_id: company_id, 
    //         deletedAt: null
    //     }, 
    //     include: [
    //         {
    //             model: models.gray_orders,
    //             required: Object.keys(order_condition).length ? true : false, 
    //             where: order_condition
    //         }
    //     ],
    //     subQuery: false,  // ✅ Fixes the issue
    //     raw: true
    // });
    

    res.status(200).json(new ApiResponse(200, {scheduleDeliveryList, count}, "Schedule delivery list fetched successfully"))
})


const getOneScheduleDelivery = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    const {
        id , delivery_date
    } = req.query

    const condition = {
        company_id
    }

    if(!id && !delivery_date) {
        throw new ApiError(400, "Id OR delivery date is required")
    }

    if(delivery_date){
        condition.delivery_date = delivery_date
    }

    if(id){
        condition.id = id
    }

    const scheduleDelivery = await models.schedule_gray_order_delivery.findOne({
        where : condition,
        include : [
            {
                model : models.gray_orders,
            },
            {
                model : models.parties,
                include : [{
                    model : models.users
                }]
            },
            {
                model : models.inhouse_quality
            }
        ]
    })

    res.status(200).json(new ApiResponse(200, {scheduleDelivery}, "Schedule delivery fetched successfully"))
})

const getOrderScheduleDelivery = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    const {id} = req.query ; 
    
    if (!id){
        throw new ApiError("Order id is required") ; 
    }

    const scheduleOrderDelivery = await models.schedule_gray_order_delivery.findAll({
        where: {
            company_id: company_id, 
            gray_order_id: id, 
            deletedAt: null
        }
    })

    res.status(200).json(new ApiResponse(200, scheduleOrderDelivery, "Order schedule delivery fetch successfully")) ; 
})

module.exports = {
    createYarnOrder,
    updateYarnOrder,
    getYarnOrderList,
    getYarnOrderById,
    deleteYarnOrder,
    createYarnOrderAdvance,
    getYarnOrderAdvancesList,
    createSizeBeamOrder,
    updateSizeBeamOrder,
    getSizeBeamOrderList,
    getSizeBeamOrderById,
    deleteSizeBeamOrder,
    yarnOrderNoList,
    createGrayOrder,
    updateGrayOrder,
    getGrayOrderList,
    getGrayOrderById,
    deleteGrayOrder,
    createReciveSizeBeamOrder,
    updateReciveSizeBeamOrder,
    getReciveSizeBeamOrderList,
    getReciveSizeBeamOrderById,
    deleteReciveSizeBeamOrder,
    createReciveSizeBeamBill,
    getReciveSizeBeamBillList,
    getReciveSizeBeamBillById, 
    getLastSizeBeamOrderNo,
    getLastReciveSizeBeamOrderNo,
    deleteReciveSizeBeamBill,
    getGrayOrderQualityMeters,
    getScheduleDeliveryList,
    getOneScheduleDelivery,
    createScheduleDelivery,
    updateScheduleDelivery,
    deleteScheduleDelivery,
    createReciveSizeBeamOrderReturn, 
    getOrderScheduleDelivery
}



// size beam order flow
// challan bani gyu pn status update nathi thatu receive size beam
// size beam order detail list api 
