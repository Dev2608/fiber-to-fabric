const catchAsync = require("../../utils/catchAsync");
const models = require("../../models");
const permissionController  = require("../permission.controller");
const { purchaseService, permissionService, yarnStockCompanyService, qualityMasterService, userService, vehicleService, orderMasterService, accountService } = require("../../services");
const { ApiResponse } = require("../../utils/apiResponse");
const pagination = require("../../utils/pagination");
const Joi = require("joi");
const ApiError = require("../../utils/apiError");
const { Op, where, Sequelize } = require("sequelize");
const { createDateRange } = require("../../utils/fromAndToParser");
const { getPaymentStatementVoucherNo } = require("../../services/company.service");
const { calculateFinalNetAmount } = require("../../utils/billAmountCalculation");

const createPurchaseTaka = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const user_id = req.user.id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "purchase-taka",
        opration: "create",
        user_id,
        company_id
    })

    if(!permission){
        throw new ApiError(403, "You don't have permission to create yarn stock report")
    }
    const t = await models.sequelize.transaction();
    const purchaseTakaChallanSchema = Joi.object({
        delivery_address: Joi.string().required(),
        gst_state: Joi.string().required(),
        gst_in: Joi.string().required(),
        challan_no: Joi.string().required(),
        gray_order_id: Joi.number().integer().required(),
        supplier_id: Joi.number().integer().required(),
        broker_id: Joi.number().integer().required(),
        quality_id: Joi.number().integer().required(),
        total_meter: Joi.number().integer().required(),
        total_weight: Joi.number().precision(2).required(),
        total_taka: Joi.number().precision(2).required(),
        pending_meter : Joi.number().required(),
        pending_weight : Joi.number().precision(2).required(),
        pending_taka : Joi.number().precision(2).required(),
        is_grey: Joi.boolean().required(),
        purchase_challan_detail: Joi.array().items(
            Joi.object({
                taka_no: Joi.number().required(),
                meter: Joi.number().integer().required(),
                weight: Joi.number().precision(2).required(),
            })
        ).required(),
      }).unknown(true);

      const { value, error } = purchaseTakaChallanSchema.validate(req.body);

      if (error) {
        throw new ApiError(401, error);
      }

      const takaNumbers = value.purchase_challan_detail.map(item => item.taka_no);
      const uniqueTakaNumbers = new Set(takaNumbers);

        if (takaNumbers.length !== uniqueTakaNumbers.size) {
            throw new ApiError(400,"Duplicate taka_no values found in job_challan_detail.");
        }


      const existChallan = await models.purchase_taka_challan.findOne({
        where : {
            challan_no : value.challan_no,
            company_id
        }
      })
      if(existChallan){
        throw new ApiError(400, "Challan no already exist")
      }

      const isOrderFinished = await models.gray_orders.findOne({
        where : {
            id : value.gray_order_id,
            company_id,
            status : "complete"
        }
      })

      if(isOrderFinished){
        throw new ApiError(400, "Gray order is finished")
      }

      if(value.supplier_id){
        const supplier = await userService.findOneUser({
            where : {
                id : value.supplier_id,
                company_id
            }
        })

        if(!supplier){
            throw new ApiError(404, "supplier not found")
        }
      }

      if(value.quality_id){
        const quality = await qualityMasterService.findOneInhouseQuality({
            where : {
                id : value.quality_id, 
                company_id
            }
        })

        if(!quality){
            throw new ApiError(404, "quality not found")
        }
      }


      if(value.broker_id){
        const broker = await userService.findOneUser({
            where : {
                id : value.broker_id,
                company_id
            }
        })

        if(!broker){
            throw new ApiError(404, "broker not found")
        }
    }

    let grayOrder;
    if(value.gray_order_id){
        grayOrder = await orderMasterService.findOneGrayOrder({
            where : {
                id : value.gray_order_id,
                company_id,
                order_type : "purchase/trading"
            }
        })

        if(!grayOrder){
            throw new ApiError(404, "gray order not found")
        }
    }

    let grayOrder_obj = {
        pending_taka :value.pending_taka,
        pending_meter : value.pending_meter,
        delivered_taka : +grayOrder.total_taka - +value.pending_taka,
        delivered_meter : +grayOrder.total_meter - +value.pending_meter
    }
    // total meter validation
    if(+grayOrder_obj.pending_meter <= 0){
        grayOrder_obj.status = "complete"
    }

    await orderMasterService.updateGrayOrder(
        grayOrder_obj, {
            where : {
                id : value.gray_order_id,
                company_id
            }
        },
        t
    )
    
    const purchaseTaka = await purchaseService.createPurchaseTaka({...value, company_id, created_by: user_id},t)
    let purchasetakaDetail;
    if(value.purchase_challan_detail){
        purchasetakaDetail = await purchaseService.createPurchaseTakaDetails(value.purchase_challan_detail.map(detail => {
            return {
                ...detail,
                taka_challan_id : purchaseTaka.id,
                company_id
            }
        }), t)
    }

    await t.commit();
    res.locals.message = "Purchase taka created successfully"
    res.status(200).json(new ApiResponse(200, purchaseTaka, "Purchase taka created successfully"))
})

const updatePurchaseTaka = catchAsync(async (req, res) => {
        const company_id = req.query.company_id
    const user_id = req.user.id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "purchase-taka",
        opration: "update",
        user_id,
        company_id
    })

    if(!permission){
        throw new ApiError(403, "You don't have permission to create yarn stock report")
    }
    const t = await models.sequelize.transaction();
    const purchaseTakaChallanSchema = Joi.object({
        delivery_address: Joi.string().optional().allow(null),
        gst_state: Joi.string().optional().allow(null),
        gst_in: Joi.string().optional().allow(null),
        challan_no: Joi.string().optional().allow(null),
        gray_order_id: Joi.number().integer().optional().allow(null),
        supplier_id: Joi.number().integer().optional().allow(null),
        broker_id: Joi.number().integer().optional().allow(null),
        quality_id: Joi.number().integer().optional().allow(null),
        total_meter: Joi.number().integer().optional().allow(null),
        total_weight: Joi.number().precision(2).optional().allow(null),
        total_taka: Joi.number().precision(2).optional().allow(null),
        pending_meter : Joi.number().required(),
        pending_weight : Joi.number().precision(2).required(),
        pending_taka : Joi.number().precision(2).required(),
        is_grey: Joi.boolean().optional().allow(null),
        purchase_challan_detail: Joi.array().items(
            Joi.object({
                taka_no: Joi.number().required(),
                meter: Joi.number().integer().required(),
                weight: Joi.number().precision(2).required(),
            })
        ).optional().allow(null)
      });

      const { value, error } = purchaseTakaChallanSchema.validate(req.body);

      if (error) {
        throw new ApiError(401, error);
      }

      const PurchaseTaka = await purchaseService.findOnePurchaseTaka({
        where : {
            id : req.params.id,
            company_id
        },
      })

      if(value.supplier_id){
        const supplier = await userService.findOneUser({
            where : {
                id : value.supplier_id,
                company_id
            }
        })

        if(!supplier){
            throw new ApiError(404, "supplier not found")
        }
      }

      if(value.quality_id){
        const quality = await qualityMasterService.findOneInhouseQuality({
            where : {
                id : value.quality_id, 
                company_id
            }
        })

        if(!quality){
            throw new ApiError(404, "quality not found")
        }
      }


      if(value.broker_id){
        const broker = await userService.findOneUser({
            where : {
                id : value.broker_id,
                company_id
            }
        })

        if(!broker){
            throw new ApiError(404, "broker not found")
        }
    }

    let grayOrder = await orderMasterService.findOneGrayOrder({
        where : {
            id : PurchaseTaka.gray_order_id,
        }
    });
    if(value.gray_order_id){
        grayOrder = await orderMasterService.findOneGrayOrder({
            where : {
                id : value.gray_order_id,
                company_id
            }
        })

        if(!grayOrder){
            throw new ApiError(404, "gray order not found")
        }
    }
    
    let grayOrder_obj = {}
    grayOrder_obj = {
        pending_taka :value.pending_taka,
        pending_meter : value.pending_meter,
        delivered_taka : +grayOrder.total_taka - +value.pending_taka,
        delivered_meter : +grayOrder.total_meter - +value.pending_meter
    }

    // total meter validation
    if(value.pending_meter <= 0){
        grayOrder_obj.status = "complete"
    }

    if(value.pending_meter > 0){
        grayOrder_obj.status = "pending"
    }

    await orderMasterService.updateGrayOrder(
        grayOrder_obj, {
            where : {
                id : grayOrder.id,
                company_id
            }
        },
        t
    )
    

    const purchaseTaka = await purchaseService.updatePurchaseTaka({...value},{
        where : {
            id : req.params.id,
        }
    },t)

    let purchasetakaDetail;
    if(value.purchase_challan_detail){
        await purchaseService.deletePurchaseTakaDetails({where :{ taka_challan_id : req.params.id, company_id}})
        purchasetakaDetail = await purchaseService.createPurchaseTakaDetails(value.purchase_challan_detail.map(detail => {
            return {
                ...detail,
                taka_challan_id : req.params.id,
                company_id
            }
        }), t)
    }
    
    await t.commit();
    res.locals.message = "Purchase taka updated successfully"
    res.status(200).json(new ApiResponse(200, purchaseTaka, "Purchase taka updated successfully"))
})

const getPurchaseTakaById = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    const id = req.params.id

    const condition = {
        company_id,
        id
    }

    const purchase_taka = await purchaseService.findOnePurchaseTaka({
        where : condition,
        include : [
            {
                model : models.purchase_challan_detail,
            },
            {
                model : models.gray_orders,
            },
            {
                model : models.supplier,
            },
            {
                model : models.users,
                as : "broker",
            },
            {
                model : models.inhouse_quality,
            }
        ]
    })
    
    return res.status(200).json(new ApiResponse(200, purchase_taka, "Purchase taka fetch successfully"))
})

const getPurchaseTakaList = catchAsync(async (req, res) => {
    let {page = 0, pageSize = 10 , sortOn , sortOrder , from , to , search, quality_id , challan_no , order_no, bill_status, supplier_id , supplier_name, payment_status, bill_id, bill_from, bill_to, bill_no , bill_listing} = req.query

    let condition = req.condition
    let grayOrderCondition = {}
    let supplierCondition = {}
    let billCondition = {}

    if(bill_id){
        billCondition.id = bill_id
    }

    if(bill_no){
        billCondition.invoice_no = bill_no
    }

    if(payment_status){
        billCondition.is_paid = payment_status === "paid" ? true : false
    }

    if(from && to) {
        condition.createdAt = createDateRange(from, to)
    }

    if(bill_from && bill_to) {
        billCondition.createdAt = createDateRange(bill_from, bill_to)
    }

    if(supplier_id){
        condition.supplier_id = supplier_id
    }

    if(supplier_name){
        supplierCondition.supplier_name = supplier_name
    }

    if(search) {
        condition[Op.or] = [{
         order_no : {
            [Op.like]: `%${search}%`,
          },
        },
        {
         challan_no : {
            [Op.like]: `%${search}%`,
          },
        }
        ]
    }

    if(quality_id){
        condition.quality_id = quality_id
    }

    if(bill_status){
        condition.bill_status = bill_status
    }

    if(challan_no){
        condition.challan_no = challan_no
    }

    if(order_no){
        grayOrderCondition.order_no = order_no
    }

    sortOn = sortOn ? sortOn : "id"
    sortOrder = sortOrder ? sortOrder : "DESC"

    let order = [[sortOn, sortOrder]]

    let query = {
        where: condition,
        include : [
          {
              model : models.purchase_challan_detail,
          },
          {
              model : models.gray_orders,
              required : Object.keys(grayOrderCondition).length ? true : false,
              where : grayOrderCondition
          },
          {
              model : models.supplier,
              where : supplierCondition,
              include : [
                  {
                      model : models.users
                  }
              ],
              required : supplierCondition.supplier_name ? true : false
          },
          {
              model : models.users,
              as : "broker",
          },
          {
              model : models.inhouse_quality,
          },
          {
            model : models.purchase_taka_bills,
            where : billCondition,
            required : Object.entries(billCondition).length !== 0 ? true : bill_listing?true:false
          }
      ],
      distinct: true,
      }

    const row = await purchaseService.getAllPurchaseTaka({...query, order});
    const count = await purchaseService.countAllPurchaseTaka(query);

    let startIndex = page * pageSize
    let lastIndex = startIndex + pageSize

    let rows = row.slice(startIndex, lastIndex)

    let { total_taka, total_meter, total_amount, total_netAmount } = row.reduce((acc, curr) => {
        acc.total_taka += Number(curr.total_taka);
        acc.total_meter += Number(curr.total_meter);

        acc.total_amount += Number(curr?.purchase_taka_bill?.amount)
        acc.total_netAmount += Number(curr?.purchase_taka_bill?.net_amount)
        return acc;
    }, {
        total_taka: 0,
        total_meter: 0,
        total_amount : 0,
        total_netAmount : 0
    });

    return res.status(200).json(new ApiResponse(200, {rows, count, total_taka, total_meter, total_amount, total_netAmount}, "Purchase taka fetch successfully"))
})

const getPurchaseTakaDetailList = catchAsync(async (req, res) => {
    let {page , pageSize , sortOn , sortOrder , from , to , search, quality_id , challan_no , order_no, supplier_name, supplier_id, taka_no,is_stock} = req.query
    
    let condition = req.condition
    let grayOrderCondition = {}
    let detailCondition = {}
    let supplierCondition = {}

    if(from && to) {
        condition.createdAt = createDateRange(from, to)
    }

    if(is_stock){
        detailCondition.is_stock = is_stock
    }

    if(search) {
        detailCondition[Op.or] = [{
         taka_no : {
            [Op.like]: `%${search}%`,
          },
        }
        ]
    }

    if(quality_id){
        condition.quality_id = quality_id
    }

    if(challan_no){
        condition.challan_no = challan_no
    }

    if(order_no){
        grayOrderCondition.order_no = order_no
    }

    if(taka_no){
        detailCondition.taka_no = taka_no
    }

    if(supplier_name){
        supplierCondition.supplier_name = supplier_name
    }

    if(supplier_id){
        condition.supplier_id = supplier_id
    }

    sortOn = sortOn ? sortOn : "id"
    sortOrder = sortOrder ? sortOrder : "ASC"
    let order = [[sortOn, sortOrder]]

    let query = {
        where: detailCondition,
        include : [
          {
              model : models.purchase_taka_challan,
              where : condition,
              required : true,
              include : [
                {
                    model : models.gray_orders,
                    where : Object.keys(grayOrderCondition).length ? grayOrderCondition : undefined,

                },
                {
                    model : models.supplier,
                    where : Object.keys(supplierCondition).length ? supplierCondition : undefined, 
                    required : Object.keys(supplierCondition).length ? true : false,
                    include : [
                        {
                            model : models.users,
                            as : "user"
                        }
                    ]
                },
                {
                    model : models.users,
                    as : "broker",
                },
                {
                    model : models.inhouse_quality,
                }
              ]
          },
          {
            model : models.sale_challans,
            required : false
          }   
        ]
    }

    const row = await purchaseService.getAllPurchaseTakaDetails({...query, order});
    const count = await purchaseService.countAllPurchaseTakaDetails(query);

    let startIndex = page * pageSize
    let lastIndex = startIndex + pageSize
    let rows = row.slice(startIndex, lastIndex)

    let {total_meter, total_weight} = row.reduce((acc, curr) => {
        acc.total_meter += Number(curr.meter);
        acc.total_weight += Number(curr.weight);
        return acc;
    }, {
        total_meter: 0,
        total_weight: 0
    });

    return res.status(200).json(new ApiResponse(200, {rows, count,total_meter, total_weight}, "Purchase taka fetch successfully"))
})

const  deletePurchaseTaka = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    const id = req.params.id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "purchase-taka",
        opration: "delete",
        user_id,
        company_id
    })

    if(!permission){
        throw new ApiError(403, "You don't have permission to create yarn stock report")
    }

    const purchaseTaka = await purchaseService.findOnePurchaseTaka({
        where : {
            id
        }
    })

    if(!purchaseTaka){
        throw new ApiError(404, "Purchase taka not found")
    }

    const grayOrder = await orderMasterService.findOneGrayOrder({
        where : {
            id : purchaseTaka.gray_order_id
        }
    })

    let grayOrder_obj = {
        pending_taka :  Number(grayOrder.pending_taka) + Number(purchaseTaka.total_taka),
        pending_meter : Number(grayOrder.pending_meter) +  Number(purchaseTaka.total_meter),
        delivered_taka : grayOrder.delivered_taka - purchaseTaka.total_taka,
        delivered_meter : grayOrder.delivered_meter - purchaseTaka.total_meter,
        status : (Number(grayOrder.pending_meter) +  Number(purchaseTaka.total_meter))  >  0 ? "pending": "complete"
    }
    
    await orderMasterService.updateGrayOrder(
        grayOrder_obj, {
            where : {
                id : purchaseTaka.gray_order_id,
                company_id
            }
        }
    )


    
    await purchaseService.deletePurchaseTakaDetails({
        where : {
            taka_challan_id : id
        }
    })

    await purchaseService.deletePurchaseTaka({
        where : {
            id
        }
    })

    res.locals.message = "Purchase taka deleted successfully"
    return res.status(200).json(new ApiResponse(200, null, "Purchase taka deleted successfully"))
})

const createPurchaseTakaReturn = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    const permission = await permissionController.checkPermissionGranted({
        sub_module: "purchase_taka_return",
        opration: "create",
        user_id,
        company_id
    })
    if(!permission){
        throw new ApiError(403, "You don't have per mission to create purchase taka return")  
    }
   
    const retrunTakaSchema = Joi.object({
        purchase_challan_id : Joi.number().integer().required(),
        purchase_challan_detail_ids : Joi.array().required().items(Joi.number().integer().required()),
        createdAt : Joi.date().required(),
        supplier_name : Joi.string().required(),
        quality_id : Joi.number().integer().required()
    })

    const {value,error} = retrunTakaSchema.validate(req.body)
    if(error){
        throw new ApiError(400, error.details[0].message)
    }

    const transaction = await models.sequelize.transaction(); 
    const retrunTaka = await models.purchased_return.create({
        ...value, company_id, created_by : user_id
    }, {
        transaction
    });

    let total_meter = 0
    for(let item of value.purchase_challan_detail_ids){
        const takaDetailForCheck =await models.purchase_challan_detail.findOne({where : {id : item, company_id, is_returned: true}, transaction})
        if(takaDetailForCheck){
            throw new ApiError(400, "Taka already returned")
        }
        await models.purchase_challan_detail.update({ is_returned : true, purchased_return_id : retrunTaka.id}, {where : {id : item, company_id}, transaction})
        const takaDetail =await models.purchase_challan_detail.findOne({where : {id : item, company_id}, transaction})
        total_meter += Number(takaDetail.meter)
    }


    const purchaseTakaChallan = await models.purchase_taka_challan.findOne({
        where : {
            id : value.purchase_challan_id,
            company_id
        }, 
        include : [{
           model : models.purchase_challan_detail
        },{
            model : models.purchase_taka_bills
        }],
        transaction
    })

    const hasNonReturnedItems = purchaseTakaChallan.purchase_challan_details.some(
        (detail) => detail.is_return === false
      );

      if(!hasNonReturnedItems){
        await models.purchase_taka_challan.update({is_return : true}, {where : {id : value.purchase_challan_id, company_id}, transaction})
      }


    // create debitnote here ???
    const debitNoteNumber = await accountService.getLastDebitNoteNumber(company_id);

    const orderDetail = await models.gray_orders.findOne({
        where : {
            id : purchaseTakaChallan.gray_order_id,
            company_id
        }
    })

    let amount = 0
    amount = Number(total_meter) * Number(orderDetail.rate) ; 
    let discount_value = purchaseTakaChallan?.purchase_taka_bill?.discount_value ;
    let discount_amount = (+discount_value * +amount) / 100 ; 
    amount = +amount - +discount_amount ; 

    const SGST_value = purchaseTakaChallan.purchase_taka_bill.SGST_value;  
    const CGST_value =  purchaseTakaChallan.purchase_taka_bill.CGST_value ; 
    const IGST_value =  purchaseTakaChallan.purchase_taka_bill.IGST_value ; 
    const TDS_value = purchaseTakaChallan?.purchase_taka_bill.TDS_value ; 

    let billReturnInfo = calculateFinalNetAmount(
        amount, 
        SGST_value, 
        CGST_value, 
        IGST_value, 
        0, 
        TDS_value
    ); 

    // let SGST_amount = (amount * purchaseTakaChallan.purchase_taka_bill.SGST_value)/100
    // let CGST_amount = (amount * purchaseTakaChallan.purchase_taka_bill.CGST_value)/100
    // let IGST_amount = (amount * purchaseTakaChallan.purchase_taka_bill.IGST_value)/100
   
    // const net_amount_without_roundoff = amount + SGST_amount + CGST_amount + IGST_amount 
    // const net_amount = Math.round(net_amount_without_roundoff) 
    
    const debitNoteObject = {
        company_id,
        created_by: user_id,
        supplier_id: purchaseTakaChallan.supplier_id,
        model: "purchase_taka_bills",
        bill_id : purchaseTakaChallan.purchase_taka_bill.id,
        debit_note_number: debitNoteNumber,
        debit_note_type: "purchase_return",
        quality_id: value.quality_id,
        gray_order_id: purchaseTakaChallan.gray_order_id,
        return_id: retrunTaka.id,
        total_taka: value.purchase_challan_detail_ids.length,
        total_meter,
        amount,
        SGST_value : purchaseTakaChallan.purchase_taka_bill.SGST_value,
        SGST_amount: billReturnInfo?.sgstAmount,
        CGST_value : purchaseTakaChallan.purchase_taka_bill.CGST_value,
        CGST_amount: billReturnInfo?.cgstAmount,
        IGST_value : purchaseTakaChallan.purchase_taka_bill.IGST_value,
        IGST_amount: billReturnInfo?.igstAmount,
        net_amount: billReturnInfo?.roundedNetAmount,
        invoice_no: purchaseTakaChallan.purchase_taka_bill.invoice_no,
        net_rate: orderDetail.rate,
        round_off_amount : billReturnInfo?.roundOffValue,  
        purchase_return_id : retrunTaka.id,
        purchase_challan_id : value.purchase_challan_id,
        extra_tex_value: TDS_value, 
        extra_tex_amount: billReturnInfo?.tdsAmount,
        extra_tex_name: "TDS", 
        particular_name: "Purchase Return"
      }

    const debitNote = await models.debit_notes.create(debitNoteObject, {transaction})
    await transaction.commit()

    res.locals.message = "Purchase taka return created successfully"
    return res.status(200).json(new ApiResponse(200, retrunTaka, "Purchase taka return created successfully"))
})

const getPurchaseTakaReturnList = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    
    let {page, pageSize, supplier_name, quality_id, from, to, sortOn, sortOrder, challan_no} = req.query

    const condition = {
        company_id
    }
    const takaCondition = {}

    sortOn = sortOn ? sortOn : "id"
    sortOrder = sortOrder ? sortOrder : "DESC"

    if(supplier_name){
       condition.supplier_name = supplier_name
    }

    if(quality_id){
        condition.quality_id = quality_id
    }

    if(from && to){
        condition.createdAt = createDateRange(from, to)
    }

    if(challan_no){
        takaCondition.challan_no = challan_no
    }

    const query = {
        where : condition,
        include : [
            {
                model :  models.purchase_taka_challan,
                where : takaCondition,
                required : Object.keys(takaCondition).length ? true : false,
                include : [
                    {
                        model : models.purchase_challan_detail,
                    },
                    {
                        model : models.gray_orders
                    },
                    {
                        model : models.supplier,
                        include : [
                            {
                                model : models.users
                            }
                        ]
                    },
                    {
                        model : models.users,
                        as : "broker",
                    },
                    {
                        model : models.inhouse_quality,
                    },
                    {
                      model : models.purchase_taka_bills,
                      required : false
                    }
                ]
            },{
                model : models.debit_notes
            }
         ],
         distinct : true
    }

    const rows = await models.purchased_return.findAll(pagination({...query, order : [ [sortOn, sortOrder] ], offset : parseInt(page * pageSize), limit : parseInt(pageSize)}, {page, pageSize}));

    const count = await models.purchased_return.count({...query});
    return res.status(200).json(new ApiResponse(200, {rows,count}, "Purchase taka return list fetch successfully"))
})

const getPurchaseTakaReturnById = catchAsync(async (req, res) => {
    const id =  req.params.id 
    const company_id = req.query.company_id

    const condition =  {
        company_id,
        id 
    }

    const retrunTakaDetail = await models.purchased_return.findOne({
        where : condition,
        include : [
            {
                model :  models.purchase_taka_challan,
                include : [
                    {
                        model : models.purchase_challan_detail,
                    },
                    {
                        model : models.gray_orders
                    },
                    {
                        model : models.supplier,
                    },
                    {
                        model : models.users,
                        as : "broker",
                    },
                    {
                        model : models.inhouse_quality,
                    },
                    {
                      model : models.purchase_taka_bills,
                      required : false
                    }
                ]
            }
         ],
         distinct : true
    })

    res.status(200).json(new ApiResponse(200, retrunTakaDetail, "Purchase taka return detail fetch successfully"))
})

const createPurchaseBill = catchAsync(async (req, res) => {
   const user_id = req.user.id
   const company_id = req.query.company_id
   const {bill_id} = req.query
   const permission = await permissionController.checkPermissionGranted({
       sub_module: "purchase_taka_bill",
       opration: "create",
       user_id,
       company_id
   })
   if(!permission){
       throw new ApiError(403, "You don't have permission to create purchase bill")  
   }

   const yarnBillsSchema = Joi.object({
    // gray_order_id: Joi.number().integer().required(),
    invoice_no: Joi.string().required(),    
    bill_date: Joi.date().required(),
    due_date: Joi.date().optional().allow(null),
    taka_challan_id: Joi.number().integer().required(),
    discount_value: Joi.number().precision(2).required(),
    discount_amount: Joi.number().precision(2).required(),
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
    TDS_value: Joi.number().precision(2).required(),
    after_TDS_amount: Joi.number().precision(2).required(),
    rate: Joi.number().precision(2).required(),
    amount: Joi.number().precision(2).required(),
});

  const { error, value } = yarnBillsSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error)
  }

  const existInvoiceNumber = await models.purchase_taka_bills.findOne({
    where : {
      invoice_no : value.invoice_no,
      company_id
    }
  })

  if(existInvoiceNumber && !bill_id){
    throw new ApiError(401, "Invoice number already exist")
  }

  const existBillForChallan = await models.purchase_taka_bills.findOne({
    where : {
      taka_challan_id : value.taka_challan_id,
      company_id
    }
  })

  if(existBillForChallan && !bill_id){
    throw new ApiError(400, "Bill already exist for this challan")
  }

//   const is_calculation_correct = await purchaseService.validatepurchaseBillCalucation(value)

  let challanCondition = { taka_challan_id: value.taka_challan_id, company_id }

   if(bill_id){
    challanCondition = {id : bill_id, company_id }
   }

   const challan = await purchaseService.findOnePurchaseTakaBill({
    where: challanCondition
   })

   const t = await await models.sequelize.transaction();

   let yarnPurchaseTakaBill;
  if(!challan){
    yarnPurchaseTakaBill = await purchaseService.createPurchaseTakaBill({
    ...value, created_by : user_id, company_id
  },t)

  if(value.taka_challan_id && yarnPurchaseTakaBill){
    const yarnChallan = await purchaseService.updatePurchaseTaka({bill_status : "received"},{
      where : {
         id : value.taka_challan_id
      }
    },t)
   }
  }else{
    yarnPurchaseTakaBill = await purchaseService.updatePurchaseTakaBill({
      ...value, created_by : user_id, company_id
    }, {where : challanCondition},t)
  }

  if(!yarnPurchaseTakaBill){
    throw new ApiError(400, "Purchase taka bill not created")
  }

  await t.commit();
  let message = bill_id ? "Purchase taka bill updated successfully" : "Purchase taka bill created successfully"
  res.locals.message = message
  res.status(200).json(new ApiResponse(200, {yarnPurchaseTakaBill}, message))

})

const createPurchaseManualBill = catchAsync(async (req, res) => {
    const user_id = req.user.id;
    const company_id = req.query.company_id;

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "purchase_taka_bill",
        opration: "create", 
        user_id,
        company_id
    });

    if (!permission) {
        throw new ApiError(403, "You don't have permission to create purchase bill");
    }

    const yarnBillsSchema = Joi.object({
        invoice_no: Joi.string().required(),
        bill_date: Joi.date().required(),
        due_date: Joi.date().optional().allow(null),
        discount_value: Joi.number().precision(2).required(),
        discount_amount: Joi.number().precision(2).required(),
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
        TDS_value: Joi.number().precision(2).required(),
        after_TDS_amount: Joi.number().precision(2).required(),
        rate: Joi.number().precision(2).required(),
        amount: Joi.number().precision(2).required(),
        supplier_id: Joi.number().required(), 
        broker_id: Joi.number().required(),
        quality_id: Joi.number().required(), 
        total_meter: Joi.number().required() , 
        total_taka: Joi.number().required(), 
        total_weight: Joi.number().required(), 
        gst_state: Joi.string().allow(null),
        gst_in: Joi.string().allow(null), 
        delivery_address: Joi.string().allow(null), 
        yarn_stock_company_id: Joi.string().required()
    });

    const { error, value } = yarnBillsSchema.validate(req.body);

    if (error) {
        throw new ApiError(400, error);
    }

    // Check challan number alerady exists or not 
    const isChallanExists = await models.purchase_taka_challan.findOne({
        where:{
            company_id: company_id, 
            challan_no: value.invoice_no
        }
    }); 

    if (isChallanExists){
        throw new ApiError(400, "Purchase challan already exists with this challan number") ; 
    }

    // Check bill number already exists or not 

    const isBillExists = await models.purchase_taka_bills.findOne({
        where:{
            company_id: company_id, 
            invoice_no: value.invoice_no
        }
    })

    if (isBillExists){
        throw new ApiError(400, "Purchase bill already exists with this invoice number") ; 
    }

    const t = await models.sequelize.transaction();

    // Create purchase challan 
    const purchaseChallan = await purchaseService.createPurchaseTaka({
        company_id: company_id, 
        created_by: user_id, 
        challan_no: value.invoice_no, 
        supplier_id: value.supplier_id, 
        broker_id: value.broker_id, 
        quality_id: value.quality_id, 
        total_meter: value.total_meter, 
        total_taka: value.total_taka, 
        total_weight: value.total_weight, 
        bill_status: "received",
        is_grey: true, 
        is_manually: true, 
        delivery_address: value.delivery_address, 
        gst_state: value.gst_state, 
        gst_in: value.gst_in, 
        yarn_stock_company_id: value.yarn_stock_company_id, 
        bill_status: "received"
    }, t)

    // Create purchasse bill related functionality
    const purchaseBill = await purchaseService.createPurchaseTakaBill({
        company_id: company_id, 
        created_by: user_id, 
        bill_date: value.bill_date, 
        due_date: value.due_date,
        discount_value: 0 ,
        discount_amount: 0,
        SGST_value: value.SGST_value, 
        SGST_amount: value.SGST_amount, 
        CGST_value: value.CGST_value, 
        CGST_amount: value.CGST_amount,
        IGST_amount: value.IGST_amount, 
        IGST_value: value.IGST_value,
        round_off_amount: value.round_off_amount, 
        net_amount: value.net_amount, 
        TDS_value: value.TDS_value, 
        after_TDS_amount: value.after_TDS_amount,
        TCS_value: 0, 
        TCS_amount: 0, 
        rate: value.rate,
        amount: value.amount,
        is_manually: true, 
        taka_challan_id: purchaseChallan.id, 
        invoice_no: value.invoice_no
    }, t)
    await t.commit();
    
    const message = "Purchase bill created successfully"

    res.locals.message = message;
    res.status(200).json(new ApiResponse(200, { purchaseBill }, message));
});

const purchaseBillLastInvoiceNumber = catchAsync(async(req,res) => {
    const {company_id} = req.query ; 

    const lastChallanNo = await models.purchase_taka_challan.findOne({
        where: {
            company_id: company_id
        }, 
        order : [["id", "DESC"]],
        attributes : ["challan_no"]
    })

    const lastBillNo = await models.purchase_taka_bills.findOne({
        where :{
            company_id: company_id
        },
        order : [["id", "DESC"]],
        attributes : ["invoice_no"]
    })

    return res
        .status(200)
        .json(new ApiResponse(200, {
            challan: lastChallanNo, 
            bill: lastBillNo
        },"Purchas bill last bill number fetch successfully"));
})

const getPurchaseBillList = catchAsync(async (req, res) => {
    const user_id = req.user.id
    let {page, pageSize, company_id, supplier_name, quality_id,fromDate, toDate, sortOn, sortOrder, bill_no, order_no, is_paid } = req.query
    
    let billCondition = { company_id }

    if(sortOn && sortOrder){
       sortOn = sortOn
       sortOrder = sortOrder
    }else{
       sortOn = 'id'
       sortOrder = 'DESC'
    }

    if(is_paid){
        billCondition.is_paid = is_paid
    }

    if(fromDate && toDate){
        billCondition.createdAt = createDateRange(fromDate, toDate)
    }
    
    let purchaseTakaCondition = {}

    if(order_no){
        const gray_order = await models.gray_orders.findOne({
            order_no : order_no,
            order_type : "purchase",
            company_id
        })

        purchaseTakaCondition.gray_order_id = gray_order.id
    }

    if(bill_no){
        purchaseTakaCondition.challan_no = {
            [Op.like] : `%${bill_no}%`
        }
    }

    if(quality_id){
        purchaseTakaCondition.quality_id = quality_id
    }


    if(supplier_name){
        let suppliers = await models.supplier.findAll({
           where :{
             supplier_name
           },
           include : [
            {
                model : models.users,
                where : {
                    company_id
                }
            }
           ]
        })

        let supplierIds = suppliers.map(supplier => supplier.id)

        purchaseTakaCondition.supplier_id = {
            [Op.in] : supplierIds
        }
    }

    let query = {
        where : billCondition,
        include : [
            {
                model : models.users,
            },
            {
                model : models.purchase_taka_challan,
                required : true,
                include : [
                    {
                        model : models.purchase_challan_detail
                    }
                ]
            },
            {
                model : models.gray_orders,
                required : true,
            }
        ],
        distinct : true
    }


   const list = await purchaseService.findAllPurchaseTakaBill(pagination({...query, order : [[sortOn, sortOrder]]}, {page, pageSize}))
   const count = await purchaseService.countPurchaseTakaBill(query)


   res.status(200).json(new ApiResponse(200, {list, count}, "Purchase bill list"))
})

const getPurchaseBillById = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    let condition = { company_id }

    if(req.query.challan_id){
        condition = { ...condition, taka_challan_id : req.query.challan_id }
    }else if(req.query.bill_id){
        condition = { ...condition, id : req.query.bill_id }
    }else{
        throw new ApiError(401, "Invalid request")
    }

    let query = {
        where : condition,
        include : [
            {
                model : models.users,
            },
            {
                model : models.purchase_taka_challan,
                include : [
                    {
                        model : models.purchase_challan_detail
                    },
                    {
                        model : models.supplier,
                        include : [
                            {
                                model : models.users
                            }
                        ]
                    }
                ]
            },
            {
                model : models.gray_orders
            }
        ]
    }

    const purchaseBill = await purchaseService.findOnePurchaseTakaBill(query)

    res.status(200).json(new ApiResponse(200, {purchaseBill}, "Purchase bill details"))
})

const createGeneralPurchaseEntry = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    
    const permission = await permissionController.checkPermissionGranted({
        user_id,
        company_id,
        sub_module : "general-purchase-entry",
        opration : 'create'
    })

    if(!permission){
        throw new ApiError(401, "Permission not granted")
    }
    
    const generalPurchaseEntrySchema = Joi.object({
        supplier_id: Joi.number().integer().positive().allow(null).optional(),
        invoice_no: Joi.string().allow(null).optional(),
        head: Joi.string().valid("expenses", "fixed_asset").allow(null).optional(),
        sub_head: Joi.string().allow(null).optional(),
        createdAt: Joi.date().default(Date.now).optional(),
        due_date: Joi.date().allow(null).optional(),
        remark: Joi.string().allow(null).optional(),
        is_millgine_bill: Joi.boolean().default(false).optional(),
        sub_total: Joi.number().precision(2).allow(null).optional(),
        discount: Joi.number().precision(2).allow(null).optional(),
        sgst_payable: Joi.number().precision(2).allow(null).optional(),
        cgst_payable: Joi.number().precision(2).allow(null).optional(),
        igst_payable: Joi.number().precision(2).allow(null).optional(),
        tds_particular_type: Joi.string().allow(null).optional(),
        tds_percentable: Joi.number().precision(2).allow(null).optional(),
        round_off: Joi.number().precision(2).allow(null).optional(),
        grand_total: Joi.number().precision(2).allow(null).optional(),
        after_tds_amount: Joi.number().precision(2).allow(null).optional(),
        is_passbook_added: Joi.boolean().default(false).optional(),
        main_total: Joi.number().precision(2).allow(null).optional(),
        main_discount: Joi.number().precision(2).allow(null).optional(),
        main_sgst: Joi.number().precision(2).allow(null).optional(),
        main_cgst: Joi.number().precision(2).allow(null).optional(),
        main_gst: Joi.number().precision(2).allow(null).optional(),
        debit_note_date: Joi.date().allow(null).optional(),
        bank_id : Joi.number().integer().allow(null).optional(),
        tds_amount: Joi.number().precision(2).allow(null).optional(), 
        main_tcs: Joi.number().precision(2).allow(null).optional(), 
        main_tcs_amount: Joi.number().precision(2).allow(null).optional()

      }).unknown(true);

    const { error, value } = generalPurchaseEntrySchema.validate(req.body);
    if (error) {
        throw new ApiError(400, error.message);
    }
    
    let millgineDetails = req.body.millgineDetails
    const generalPurchaseEntry = await models.general_purchase_entries.create({
        ...value, company_id, created_by : user_id       
    })
    if(value.is_millgine_bill){
        const generalPurchaseMillgineSchema = Joi.object({
            code: Joi.number().integer().positive().allow(null).optional(),
            description: Joi.string().allow(null).optional(),
            hsn_code: Joi.string().allow(null).optional(),
            pis: Joi.number().precision(2).allow(null).optional(),
            quantity: Joi.number().precision(2).allow(null).optional(),
            rate: Joi.number().precision(2).allow(null).optional(),
            gst: Joi.number().precision(2).allow(null).optional(),
            amount: Joi.number().precision(2).allow(null).optional(),
          });
          const generalPurchaseMillginesArraySchema = Joi.array().items(generalPurchaseMillgineSchema);
          
          const { error: millgineError, value: millgineValue } = generalPurchaseMillginesArraySchema.validate(millgineDetails);
          if (millgineError) {
            throw new ApiError(400, millgineError.message);
          }
   
        await Promise.all(
            millgineDetails.map(async (millgine) => {
                    await models.general_purchase_millgines.create({
                        general_purchase_entry_id: generalPurchaseEntry.id,
                        ...millgine
                    });
            })
        );
    }


    if(req.body.purchaseEntryDetails){
        const generalPurchaseEntryDetailSchema = Joi.object({
            class: Joi.string().allow(null).optional(),
            total: Joi.number().precision(2).allow(null).optional(),
            discount: Joi.number().precision(2).allow(null).optional(),
            sgst: Joi.number().precision(2).allow(null).optional(),
            cgst: Joi.number().precision(2).allow(null).optional(),
            total_gst: Joi.number().precision(2).allow(null).optional(),
          });

        const generalPurchaseEntryDetailArraySchema = Joi.array().items(generalPurchaseEntryDetailSchema);

        const { error: detailError } = generalPurchaseEntryDetailArraySchema.validate(req.body.purchaseEntryDetails);

        if(detailError){
            throw new ApiError(400, detailError.message);
        } 

        await Promise.all(
            req.body.purchaseEntryDetails.map(async (value) => {
                await models.general_purchase_entry_detail.create({
                    ...value,
                    general_purchase_entry_id: generalPurchaseEntry.id,
                    company_id
                })
            })
        );
    }

    if(value.bank_id){

        await models.company_bank_details.update({
                    balance : models.sequelize.literal(`balance + ${value.amount}`)
                }, {
                    where : {
                        id : value.bank_id
                }
            })

            const bankDetail = await models.company_bank_details.findOne({
                where : {
                    id : value.bank_id,
                    company_id
                }
            })

        let voucher_no = await getPaymentStatementVoucherNo(company_id)
        const passbookAudit = {
            company_id: company_id,
            created_by: user_id,
            is_cost_per_meter: false,
            particular_type: 'millgine_or_oil_billed_expenses',
            is_withdraw: false,
            company_bank_id: value.bank_id,
            cheque_no: null,
            cheque_date: null,
            voucher_no: voucher_no,
            voucher_date: new Date(),
            amount: value.grand_total,
            remarks: "millgine or oil billed expenses",
            is_one_way: false,
            is_verified: true,
            passbook_entry: true,
            is_reverted: false,
            able_to_revert: false,
            balance: bankDetail.balance,
          };

        await models.passbook_audit.create(passbookAudit)
    }
    
    res.locals.message = "General purchase entry created"
    return res.status(200).json(new ApiResponse(200, { generalPurchaseEntry }, "General purchase entry created successfully"))
})

const updateGeneralPurchaseEntry = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    const id = req.params.id

    console.log("Comes inside this functon");
    
    
    const permission = await permissionController.checkPermissionGranted({
        user_id,
        company_id,
        sub_module : "general-purchase-entry",
        opration : 'update'
    })

    if(!permission){
        throw new ApiError(401, "Permission not granted")
    }
    
    const generalPurchaseEntrySchema = Joi.object({
        // supplier_id: Joi.number().integer().positive().allow(null).optional(),
        // invoice_no: Joi.string().allow(null).optional(),
        head: Joi.string().valid("expenses", "fixed_asset").allow(null).optional(),
        sub_head: Joi.string().allow(null).optional(),
        createdAt: Joi.date().default(Date.now).optional(),
        due_date: Joi.date().allow(null).optional(),
        remark: Joi.string().allow(null).optional(),
        is_millgine_bill: Joi.boolean().default(false).optional(),
        sub_total: Joi.number().precision(2).allow(null).optional(),
        discount: Joi.number().precision(2).allow(null).optional(),
        sgst_payable: Joi.number().precision(2).allow(null).optional(),
        cgst_payable: Joi.number().precision(2).allow(null).optional(),
        igst_payable: Joi.number().precision(2).allow(null).optional(),
        tds_particular_type: Joi.string().allow(null).optional(),
        tds_percentable: Joi.number().precision(2).allow(null).optional(),
        round_off: Joi.number().precision(2).allow(null).optional(),
        grand_total: Joi.number().precision(2).allow(null).optional(),
        after_tds_amount: Joi.number().precision(2).allow(null).optional(),
        // is_passbook_added: Joi.boolean().default(false).optional(),
        main_total: Joi.number().precision(2).allow(null).optional(),
        main_discount: Joi.number().precision(2).allow(null).optional(),
        main_sgst: Joi.number().precision(2).allow(null).optional(),
        main_cgst: Joi.number().precision(2).allow(null).optional(),
        main_gst: Joi.number().precision(2).allow(null).optional(),
        // debit_note_date: Joi.date().allow(null).optional(),
      }).unknown(true);

    const { error, value } = generalPurchaseEntrySchema.validate(req.body);
    if (error) {
        throw new ApiError(400, error.message);
    }

    const generalPurchaseEntryExist = await models.general_purchase_entries.findOne({
        where : {
            id,
            company_id
        }
    })
    if(!generalPurchaseEntryExist){
        throw new ApiError(404, "General purchase entry not found")
    }
    
    let millgineDetails = req.body.millgineDetails
    const generalPurchaseEntry = await models.general_purchase_entries.update({
        ...value, company_id, created_by : user_id       
    }, {where : { id }})

    if(value.is_millgine_bill){
        const generalPurchaseMillgineSchema = Joi.object({
            code: Joi.number().integer().positive().allow(null).optional(),
            description: Joi.string().allow(null).optional(),
            hsn_code: Joi.string().allow(null).optional(),
            pis: Joi.number().precision(2).allow(null).optional(),
            quantity: Joi.number().precision(2).allow(null).optional(),
            rate: Joi.number().precision(2).allow(null).optional(),
            gst: Joi.number().precision(2).allow(null).optional(),
            amount: Joi.number().precision(2).allow(null).optional(),
          });
          const generalPurchaseMillginesArraySchema = Joi.array().items(generalPurchaseMillgineSchema);
          
          const { error: millgineError, value: millgineValue } = generalPurchaseMillginesArraySchema.validate(millgineDetails);
          if (millgineError) {
            throw new ApiError(400, millgineError.message);
          }

          await models.general_purchase_millgines.destroy({
            where : {
                general_purchase_entry_id : id
            }
         })
   
        await Promise.all(
            millgineDetails.map(async (millgine) => {
                    await models.general_purchase_millgines.create({
                        general_purchase_entry_id: id,
                        ...millgine
                    });
            })
        );
    }


    if(req.body.purchaseEntryDetails){
        const generalPurchaseEntryDetailSchema = Joi.object({
            class: Joi.string().allow(null).optional(),
            total: Joi.number().precision(2).allow(null).optional(),
            discount: Joi.number().precision(2).allow(null).optional(),
            sgst: Joi.number().precision(2).allow(null).optional(),
            cgst: Joi.number().precision(2).allow(null).optional(),
            total_gst: Joi.number().precision(2).allow(null).optional(),
          });

        const generalPurchaseEntryDetailArraySchema = Joi.array().items(generalPurchaseEntryDetailSchema);

        const { error: detailError } = generalPurchaseEntryDetailArraySchema.validate(req.body.purchaseEntryDetails);

        if(detailError){
            throw new ApiError(400, detailError.message);
        }
        
        await models.general_purchase_entry_detail.destroy({
            where : {
                general_purchase_entry_id : id
            }
        })

        await Promise.all(
            req.body.purchaseEntryDetails.map(async (value) => {
                await models.general_purchase_entry_detail.create({
                    ...value,
                    general_purchase_entry_id: id,
                    company_id
                })
            })
        );
    }
    
    res.locals.message = "General purchase entry updated successfully"
    return res.status(200).json(new ApiResponse(200, { generalPurchaseEntry }, "General purchase entry updated successfully"))
})

const updateGeneralStockInformation = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id

    const permission = await permissionController.checkPermissionGranted({
        user_id,
        company_id,
        sub_module : "general-purchase-entry",
        opration : 'update'
    })

    if(!permission){
        throw new ApiError(401, "Permission not granted")
    }

    const Joi = require('joi'); // Ensure Joi is imported

    const stockUpdateSchema = Joi.object({
        code: Joi.string().required(),
        description: Joi.string().required(),
        hsn_code: Joi.string().required(),
        pis: Joi.string().required(),
        quantity: Joi.string().required(),
        rate: Joi.number().required(),
        amount: Joi.number().required(),
        id: Joi.number().required()
    });

    // Validate the full request body
    const stockUpdateArraySchema = Joi.object({
        stockDetails: Joi.array().items(stockUpdateSchema).required()
    });

    const { value, error: detailError } = stockUpdateArraySchema.validate(req.body);

    if (detailError) {
        throw new ApiError(400, detailError.message);
    }

    // ✅ `value` itself is the array, no need for `value?.stockDetails`
    // ✅ Now `value.stockDetails` contains the validated array
    (async () => {
        for (const stockInfo of value.stockDetails) {
            await models.general_purchase_millgines.update(
                {
                    code: stockInfo?.code, 
                    description: stockInfo?.update, 
                    hsn_code: stockInfo?.hsn_code, 
                    pis: stockInfo?.pis, 
                    quantity: stockInfo?.quantity, 
                    rate: stockInfo?.rate, 
                    amount: stockInfo?.amount
                }, 
                {
                    where: {
                        id: stockInfo?.id
                    }
                }
            );
        }
    })();

    res.locals.message = "Stock updated successfully"
    res.status(200).json(new ApiResponse(200, {}, "Stock updated successfully"))
    
})

const getGeneralPurchaseEntryById = catchAsync(async (req, res) => {
    const { id } = req.params
    const generalPurchaseEntry = await models.general_purchase_entries.findOne({
        where : {id, company_id : req.query.company_id},
        include : [
            {
                model : models.supplier,
                include : [{
                    model : models.users
                }]
            },
            {
                model : models.general_purchase_millgines
            },
            {
                model : models.general_purchase_entry_detail
            }
        ]
    })

    if(!generalPurchaseEntry){
        throw new ApiError(404, "General purchase entry not found")
    }

    return res.status(200).json(new ApiResponse(200, { generalPurchaseEntry }, "General purchase entry found successfully"))
})

const listGeneralPurchaseEntries = catchAsync(async (req, res) => {
    const {
        page = 0,
        pageSize = 10,
        sortOn = "createdAt",
        sortOrder = "DESC",
        supplier_id,
        from_date,
        to_date,
        is_paid,
        company_id
    } = req.query;

    // Build query conditions
    const whereConditions = {
        company_id
    };
    if (supplier_id) {
        whereConditions.supplier_id = supplier_id;
    }
    if (from_date && to_date) {
        whereConditions.createdAt = createDateRange(from_date, to_date);
    } else if (from_date) {
        whereConditions.createdAt = {
            [Op.gte]: from_date,
        };
    } else if (to_date) {
        whereConditions.createdAt = {
            [Op.lte]: to_date,
        };
    }
    if (is_paid !== undefined && is_paid !== null) {
        whereConditions.is_paid = is_paid;
    }

    const query = {
        where : whereConditions,
        include : [ 
            {
                model : models.supplier,
                include : [{
                    model : models.users
                }]
            },
            {
                model : models.general_purchase_millgines
            },
            {
                model : models.general_purchase_entry_detail
            }
        ],
        distinct : true,
    }

    // Fetch data
    const rows = await models.general_purchase_entries.findAll({...query, order : [ [sortOn, sortOrder] ], offset : parseInt(page * pageSize), limit : parseInt(pageSize)});
    const count = await models.general_purchase_entries.count(query);

    const totalResult = await models.general_purchase_entries.findOne({
        attributes: [
            [models.sequelize.fn('SUM', models.sequelize.col('grand_total')), 'totalGrandTotal'],
            [models.sequelize.fn('SUM', models.sequelize.col('after_tds_amount')), 'totalAfterTdsAmount']
        ], 
        where: {
            company_id: company_id, 
            deletedAt: null
        }
    })

    res.status(200).json(new ApiResponse(200, {
        rows: rows,
        count: count,
        totalResult: totalResult
    }, "General purchase entries retrieved"));
});

const deleteGeneralPurchaseEntry = catchAsync(async (req, res) => {
    const { id } = req.params
    const generalPurchaseEntry = await models.general_purchase_entries.findOne({where : {id, company_id : req.query.company_id}})
    const permission = await permissionController.checkPermissionGranted({
        user_id : req.user.id,
        company_id : req.query.company_id,
        sub_module : "general-purchase-entry",
        opration : 'delete'
    })
    if(!generalPurchaseEntry){
        throw new ApiError(404, "General purchase entry not found")
    }
    await models.general_purchase_millgines.destroy({where : {general_purchase_entry_id : id}})
    await models.general_purchase_entry_detail.destroy({where : {general_purchase_entry_id : id}})
    await models.general_purchase_entries.destroy({where : {id}})
    
    res.locals.message = "General purchase entry deleted"
    return res.status(200).json(new ApiResponse(200, { }, "General purchase entry deleted"))
})

const getGeneralPurchaseEntryByCode = catchAsync(async (req, res) => {
    const { code } = req.params

    const generalPurchaseEntry = await models.general_purchase_entries.findOne({where : {company_id : req.query.company_id},
        include : [
            {
                model : models.general_purchase_millgines,
                where : {
                    code : code
                }
            }
        ]
    })
    
    if(!generalPurchaseEntry){
        throw new ApiError(404, "General purchase entry not found")
    }
    
    return res.status(200).json(new ApiResponse(200, { generalPurchaseEntry }, "General purchase entry found successfully"))
})

const getInStockTakaChallanList = catchAsync(async (req, res) => {
    let {company_id, model , supplier_id , quality_id} = req.query
    
    let rows = []
    switch (model) {
        case "job" : 

        rows = await models.job_taka_challan.findAll({
            where : {
                company_id,
                supplier_id,
                quality_id
            },
            include : [
                {
                    model : models.job_challan_detail,
                    where : {
                        in_stock : true
                    },
                    requried : true
                }
            ]
        })
             
            break;
        case 'purchase/trading' :

        rows = await models.purchase_taka_challan.findAll({
            where : {
                company_id,
                supplier_id,
                quality_id
            },
            include : [
                {
                    model : models.purchase_challan_detail,
                    where : {
                        in_stock : true
                    },
                    requried : true
                }
            ]
        })
            break;
        default:
            break;
    }


    res.status(200).json(new ApiResponse(200, {rows}, "In stock taka challan found successfully"))
})


const checkUniqueTakaNo = catchAsync(async (req, res) => {
    let { company_id, taka_no, from_taka, to_taka, auto } = req.query
    if(from_taka && to_taka && auto){
      taka_no = purchaseService.getRandomTaka(from_taka, to_taka)     
      let maxTry = 5
      while(1){
        try{
            await purchaseService.checkUniqueTakaExistOrNot({company_id, taka_no})
            break;
        }catch (err){
            maxTry--;

            if(maxTry === 0){
                throw new ApiError(400, "Not able to generate taka please create manullay")
            }
            taka_no = purchaseService.getRandomTaka(from_taka, to_taka)
        }
      }

      res.status(200).json(new ApiResponse(200, {taka_no}, "Taka challan is unique"))
    }
    
    if(!auto){
        await purchaseService.checkUniqueTakaExistOrNot({company_id, taka_no})
    }

     res.status(200).json(new ApiResponse(200, undefined, "Taka challan is unique"))  
})

module.exports = {
    createPurchaseTaka,
    updatePurchaseTaka,
    getPurchaseTakaById,
    getPurchaseTakaList,
    getPurchaseTakaDetailList,
    deletePurchaseTaka,
    createPurchaseBill,
    getPurchaseBillList,
    getPurchaseBillById,
    createPurchaseBill,
    getPurchaseBillList,
    getPurchaseBillById,
    createGeneralPurchaseEntry,
    getGeneralPurchaseEntryById,
    listGeneralPurchaseEntries,
    deleteGeneralPurchaseEntry,
    updateGeneralPurchaseEntry,
    createPurchaseTakaReturn,
    getPurchaseTakaReturnList,
    getPurchaseTakaReturnById,
    getInStockTakaChallanList,
    checkUniqueTakaNo,
    getGeneralPurchaseEntryByCode,
    updateGeneralStockInformation,
    createPurchaseManualBill, 
    purchaseBillLastInvoiceNumber
}