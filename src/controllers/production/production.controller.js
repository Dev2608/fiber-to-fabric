const Joi = require("joi");
const catchAsync = require("../../utils/catchAsync");
const models = require("../../models");
const { ApiResponse } = require("../../utils/apiResponse");
const { user_role, user_role_id } = require("../../constants/user_role");
const pagination = require("../../utils/pagination");
const { Op, where, literal } = require("sequelize");
const { productionService, qualityMasterService, purchaseService } = require("../../services");
const ApiError = require("../../utils/apiError");
const permissionController  = require("../permission.controller");
const { INHOUSE_PRODUCTION_STATUS } = require("../../constants/vars");
const { createDateRange } = require("../../utils/fromAndToParser");

const createProductionInhouse = catchAsync(async (req, res) => {
     const user_id = req.user.id
     const company_id = req.query.company_id

     const permission = await permissionController.checkPermissionGranted({
        sub_module: "inhouse-production",
        opration: "create",
        user_id,
        company_id
    })
    if(!permission){
        throw new ApiError(403, "You don't have permission to create yarn sale bill")  
    }
    
    const inhouseProductionSchema = Joi.object({
        machine_name: Joi.string().required(),
        quality_id: Joi.number().integer().positive().required(),
        production_date: Joi.date().allow(null, '').required(),
        last_enter_taka_no: Joi.number().integer().positive().required(),
        taka_no: Joi.number().integer().positive().allow(null),
        meter: Joi.number().precision(2).required(),
        weight: Joi.number().precision(2).allow(null).optional(),
        machine_no: Joi.number().integer().positive().allow(null).optional(),
        average: Joi.number().precision(2).allow(null).optional(),
        beam_no: Joi.string().allow(null, '').optional(),
        beam_load_id: Joi.number().integer().positive().required(),
        production_meter: Joi.number().precision(2).allow(null).optional(),
        pending_meter: Joi.number().precision(2).allow(null).optional(),
        pending_percentage: Joi.number().precision(2).allow(null).optional(),
        grade: Joi.string().allow(null, '').optional(),
        pis: Joi.number().allow(null).optional(),
        bhidan_confirmation: Joi.boolean().optional(),
      });

      const inhouseArraySchema = Joi.array().items(inhouseProductionSchema);

      const { error } = inhouseArraySchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message,
        });
      }
      
      let fails = []
      for(let value of req.body){
        try{
          await purchaseService.checkUniqueTakaExistOrNot({company_id, taka_no: value.taka_no})
        }catch (err){
          fails.push(value)
          continue;
         }
        if(value.beam_load_id){
            const exist = await models.loaded_beams.findOne({
                where : {
                    id : value.beam_load_id,
                    status : 'running',
                    company_id
                }
            })
    
            if(!exist){
                return res.status(400).json({
                    success : false,
                    message : 'Beam Load is not running'
                })
            }
          }
    
          if(value.quality_id){
            const quality = await qualityMasterService.findOneInhouseQuality({
                where : {
                    id : value.quality_id,
                    company_id
                }
            })
          }

          value.old_meter = value.meter
          value.old_weight = value.weight
          value.old_average = value.average
          
          const inhouseProduction = await models.inhouse_production.create({...value, status : INHOUSE_PRODUCTION_STATUS.IN_STOCK,company_id , created_by : user_id});
    
          let loadedbeamObj = {
            pending_meter : value.pending_meter,
          }
    
          if(value.pending_meter <= 0 && value.bhidan_confirmation){
            loadedbeamObj.status = 'finished'
            loadedbeamObj.is_completed = true
          }
    
          await models.loaded_beams.update(loadedbeamObj,{
            where : {
                id : value.beam_load_id,
                company_id
            }
          })    
      }

    
      res.locals.message = "Production Inhouse created successfully";
      return res.status(200).json(new ApiResponse(200, {...req.body, fails}, `Production Inhouse created successfully. ${fails.length ? `Fails taka no due to duplicate taka : ${fails.map(item => item.taka_no).join(', ')}` : ''}`));

})

const updateProductionInhouse = catchAsync(async (req, res) => {
    const id = req.params.id
    const company_id = req.query.company_id
    const user_id = req.user.id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "inhouse-production",
        opration: "update",
        user_id,
        company_id
    })
    if(!permission){
        throw new ApiError(403, "You don't have permission to create yarn sale bill")  
    }

    const inhouseProductionSchema = Joi.object({
        quality_id: Joi.number().integer().positive().required(),
        meter: Joi.number().precision(2).required(),
        weight: Joi.number().precision(2).allow(null).optional(),
        machine_no: Joi.number().integer().positive().allow(null).optional(),
        beam_no: Joi.string().allow(null, '').optional(),
        average : Joi.number().precision(2).allow(null).optional(),
        beam_load_id: Joi.number().integer().optional().allow(null),
        pending_meter: Joi.number().precision(2).allow(null).optional(),
      });

      const { value, error } = inhouseProductionSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message,
        });
      }


      if(req.body.beam_load_id){
        const exist = await models.loaded_beams.findOne({
            where : {
                id : req.body.beam_load_id,
                status : 'running',
                company_id
            }
        })

        if(!exist){
            return res.status(400).json({
                success : false,
                message : 'Loaded beam is not running'
            })
        }
      }

      if(req.body.quality_id){
        const quality = await qualityMasterService.findOneInhouseQuality({
            where : {
                id : req.body.quality_id,
                company_id
            }
        })

        if(!quality){
            return res.status(400).json({
                success : false,
                message : 'Quality not found'
            })
        }
      }

      // In house Production taka object
      const inhouseProductionCopy = await models.inhouse_production.findOne({
        where: { id },
      });

      // Check both beam id is same but machine number is not same than show error 
      if(inhouseProductionCopy.beam_load_id == req.body.beam_load_id && +inhouseProductionCopy.machine_no !== +req.body.machine_no){
         throw new ApiError(400, 'Loaded beam is not running')
      } 

      // If both beam id not mactch than user changes machine number and according to that beam lodaed id also change
      if(inhouseProductionCopy.beam_load_id != req.body.beam_load_id){
  
        const loadedBeam = await models.loaded_beams.findOne({
          where: { id: inhouseProductionCopy.beam_load_id },
        });

        const obj = {
          pending_meter : loadedBeam.pending_meter + (+inhouseProductionCopy.meter)
        }

        if(obj.pending_meter >= 0){
            obj.status = 'running'
            obj.is_completed = false
        }
        await models.loaded_beams.update(obj, { where: { id: inhouseProductionCopy.beam_load_id }})

        // update all user report 
        await models.folding_users_reports.update({
          beam_load_id :req.body.beam_load_id,
          machine_no : value.machine_no,
          quality_id : value.quality_id
        }, {
          where : {
            inhouse_production_id : id
          }
        })
      }

      
      const loadedBeamObject = {
        pending_meter : req.body.pending_meter
      }

      if(req.body.pending_meter <= 0){
        loadedBeamObject.status = 'finished'
        loadedBeamObject.is_completed = true
      }

      await models.loaded_beams.update(loadedBeamObject,{
        where : {
            id : req.body.beam_load_id,
            company_id
        }
      })

      const inhouseProduction = await models.inhouse_production.update(req.body, {
        where: { id },
      });

      res.locals.message = "Production Inhouse updated successfully";
      return res.status(200).json(new ApiResponse(200, inhouseProduction, "In House production updated successfully"))
})

const getProductionInhouseList = catchAsync(async (req, res) => {
  let {
    is_stock,
    is_tp,
    is_rework,
    type,
    quality_id,
    fromDate,
    company_id,
    toDate,
    page = 0,
    pageSize = 10,
    fromTaka,
    toTaka,
    fromMachine,
    toMachine,
    beam_no,
    challanNo,
    grade,
    folding_user_id,
    sortOn,
    sortOrder,
    is_folding
  } = req.query;

  let condition = req.condition ?? {
    company_id
  };
  let loadedBeamCondition = {};

  if (type) {
  }

  if (is_stock) {
    condition.is_stock = is_stock;
  }

  if (is_tp) {
    condition.is_tp = is_tp;
  }

  if (is_rework) {
    condition.status = INHOUSE_PRODUCTION_STATUS.REWORK;
  }

  if (quality_id) {
    condition.quality_id = quality_id;
  }

  if (fromDate && toDate) {
    condition.createdAt = createDateRange(fromDate, toDate)
  }

  if(is_folding){
    condition.is_folding = is_folding
  }

  if (fromTaka && toTaka) {
    condition.taka_no = {
      [Op.between]: [fromTaka, toTaka],
    };
  }

  if (fromMachine && toMachine) {
    loadedBeamCondition.machine_no = {
      [Op.between]: [fromMachine, toMachine],
    };
  }

  if (beam_no) {
    condition.beam_no = beam_no;
  }

  if (grade) {
    condition.grade = grade;
  }

  if(folding_user_id){
    condition.folding_user_id = folding_user_id
  }

  let query = {
    where: condition,
    include: [
      {
        model: models.inhouse_quality,
      },
      {
        model: models.loaded_beams,
        where: loadedBeamCondition,
        required: loadedBeamCondition.machine_no ? true : false,
      },
      {
        model: models.users,
      },
      {
        model: models.sale_challans,
        required: false,
        include: {
          attributes: ["id"],
          model: models.users,
          required : false,
          as: "party",
          include: {
            model: models.parties,
          },
        },
      },
    ],
  };

  sortOn = sortOn ? sortOn : "id";
  sortOrder = sortOrder ? sortOrder : "DESC";
  let order = [[sortOn, sortOrder]];

  const list = await models.inhouse_production.findAll({ ...query, order });
  const count = await models.inhouse_production.count(query);

  let startIndex = page * pageSize;
  let endIndex = +startIndex + +pageSize;
  let rows = list.slice(startIndex, endIndex);

  let { total_meters, total_weight, total_average } = list.reduce(
    (acc, item) => {
      acc.total_meters += Number(item.meter);
      acc.total_weight += Number(item.weight);
      return acc;
    },
    {
      total_meters: 0,
      total_weight: 0,
    }
  );

  let net_average = (Number(total_weight) * 100) / Number(total_meters);
  res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { rows, count, total_meters, total_weight, net_average },
        "inhouse production found successfully"
      )
    );
});

const getProductionInhouseById = catchAsync(async (req, res) => {
    const { id } = req.params
    const { company_id } = req.query
    const {taka_no, quality_id} = req.query

    const condition = {
        company_id
    }

    if(taka_no){
        condition.taka_no = taka_no
        condition.is_stock = true
    }else{
        condition.id = id
    }

    if(quality_id){
        condition.quality_id = quality_id
    }
    const inhouseProduction = await models.inhouse_production.findOne({
        where : condition,
        include : [
            {
                model : models.inhouse_quality
            },
            {
               model : models.loaded_beams           
            },
            {
               model : models.users,
            }
        ]
    })

    res.status(200).json(new ApiResponse(200, inhouseProduction, "inhouse production found successfully"))
})

const getInhouseProductionByTakaNo = catchAsync(async (req, res) => {
    const { id } = req.params
    const { company_id } = req.query
    const {is_folding, machine_name} = req.query

    const condition = {
      taka_no : id,
      company_id,
      status : INHOUSE_PRODUCTION_STATUS.IN_STOCK
    }
    if(is_folding){
        condition.is_folding = is_folding
    }

    if(machine_name){
        condition.machine_name = machine_name
    }

    const inhouseProduction = await models.inhouse_production.findOne({
        where : condition,
        include : [
            {
                model : models.inhouse_quality
            },
            {
               model : models.loaded_beams           
            },
            {
               model : models.users,
            }
        ]
    })

    res.status(200).json(new ApiResponse(200, inhouseProduction, "inhouse production found successfully"))
})

const deleteProductionInhouse = catchAsync(async (req, res) => {
    const { company_id } = req.query
    const user_id = req.user.id

    const {ids} = req.body

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "inhouse-production",
        opration: "delete",
        user_id,
        company_id
    })
    if(!permission){
        throw new ApiError(403, "You don't have permission to create yarn sale bill")  
    }
    
    for(let id of ids){
        const inhouseProductionCopy = await models.inhouse_production.findOne({
            where: { id, status : 'inStock' },
        });
    
            //  update loaded beam's pending value
            const loadedBeam = await models.loaded_beams.findOne({
              where: { id: inhouseProductionCopy.beam_load_id },
            });
    
            const obj = {
                pending_meter : loadedBeam.pending_meter + inhouseProductionCopy.meter
            }
    
            if(loadedBeam.pending_meter >= 0){
                obj.status = 'running'
                obj.is_completed = false
            }
            await models.loaded_beams.update(obj, { where: { id: inhouseProductionCopy.beam_load_id }})
    
        const inhouseProduction = await models.inhouse_production.destroy({
            where : {
                id,
                company_id
            }
        })
    }
    
    res.status(200).json(new ApiResponse(200, undefined ,"inhouse production deleted successfully"))
})

const getLastTakaNo = catchAsync(async (req, res) => {
  const { company_id } = req.query;
  const lastTakaNo = await models.inhouse_production.findOne({
    where: {
      company_id,
    },
    order: [["id", "DESC"]],
    attributes: ["taka_no", "createdAt"],
  });
  res
    .status(200)
    .json(new ApiResponse(200, lastTakaNo, "last taka no found successfully"));
});

const createOpeningProduction = catchAsync(async (req, res) => {
    const { company_id } = req.query
    const user_id = req.user.id
    const permission = await permissionController.checkPermissionGranted({
        sub_module: "opening-production",
        opration: "create",
        user_id,
        company_id
    })
    if(!permission){
        throw new ApiError(403, "You don't have permission to create opening production")  
    }

    const openingProductionSchema = Joi.object({
        deliver_address: Joi.string().optional().allow(null),
        order_id: Joi.number().integer().optional().allow(null),
        vehicle_id: Joi.number().integer().optional().allow(null),
        challan_no: Joi.string().optional().allow(null),
        customer_gst: Joi.string().optional().allow(null),
        quality_id: Joi.number().integer().optional().allow(null),
        machine_name: Joi.string().optional().allow(null),
        createdAt: Joi.date().optional().allow(null),
        pending_meter : Joi.number().integer().optional().allow(null),
        pending_weight : Joi.number().integer().optional().allow(null),
        pending_taka : Joi.number().integer().optional().allow(null),
        total_meter : Joi.number().integer().optional().allow(null),
        total_weight : Joi.number().integer().optional().allow(null),
        total_taka : Joi.number().integer().optional().allow(null),
        production_details : Joi.array().items(Joi.object({
            taka_no: Joi.number().integer().optional().allow(null),
            meter: Joi.number().optional().allow(null),
            weight: Joi.number().optional().allow(null),
            machine_no: Joi.number().integer().optional().allow(null),
            average : Joi.number().optional().allow(null),
        }))
      });

    const { value, error } = openingProductionSchema.validate(req.body);


    if(error) {
      throw new ApiError(401, error)
    }
   
    for(let detail of value.production_details){
        await purchaseService.checkUniqueTakaExistOrNot({company_id, taka_no : detail.taka_no})
    }

    let order;
    if(value.order_id) {
       order = await models.gray_orders.findOne({
        where : {
            id : value.order_id
        }
       })

       if(!order) {
        throw new ApiError(404, "order not found")
       }

       if((order && order.status === "complete")){
        throw new ApiError(400, "order is completed")
       }
    }
    const machine = await models.machines.findOne({
        where : {
            machine_name : value.machine_name
        }
    })

    // todo : if order id is there then create sale challan entry and update gray order
    let sale_challan_type = ["taka(inhouse)"]


    let sale_challan_id = null
    // if order id is exist then challan need to create
    const transaction = await models.sequelize.transaction();
    if(value.order_id) {

        const gray_order_detail = await models.gray_orders.findOne({
            where : {
                id : value.order_id,
                company_id
            },
            include : {
                model: models.users,
                as: 'party',
                include: [
                    {
                        model: models.parties,
                        required: true
                    }
                ]
            },
            transaction
        })

        if(!gray_order_detail) {
            throw new ApiError(404, "gray order not found")
        }
 
        const sale_challan_object = {
            is_gray: true,
            challan_type: 'normal_challan',
            challan_no: value.challan_no,
            createdAt: value.createdAt,
            pending_meter: value.pending_meter ,
            pending_weight: value.pending_weight,
            pending_taka: value.pending_taka,
            delivery_address: value.deliver_address,  
            gray_order_id: value.order_id,
            broker_id: gray_order_detail.broker_id,
            quality_id: gray_order_detail.quality_id,
            vehicle_id: value.vehicle_id,
            party_id: gray_order_detail.party_id,
            total_weight: value.total_weight,
            total_taka: value.total_taka,
            total_meter: value.total_meter,
            delivery_note: ''
        };

        const saleChallan = await models.sale_challans.create({...sale_challan_object, created_by : user_id, company_id}, {transaction})
        sale_challan_id = saleChallan.id
        const saleChallanTypes = await models.sale_challan_types.bulkCreate(sale_challan_type.map((item) => ({sale_challan_type : item, sale_challan_id : saleChallan.id})), {transaction})

        const saleChallanDetails = await models.sale_challan_details.bulkCreate(
          value.production_details.map((item, index) => ({
            taka_no: item.taka_no,
            meter: item.meter,
            weight: item.weight,
            index,
            lot_no: null,
            model: "taka(inhouse)",
            sale_challan_id: saleChallan.id,
            company_id,
          }), {transaction})
        );

        const orderObject = {
            pending_taka :value.pending_taka, 
            pending_meter : value.pending_meter,
            delivered_taka : order.delivered_taka + value.total_taka,
            delivered_meter : order.delivered_meter + value.total_meter,
            pending_weight : order.pending_weight + value.total_weight
        }

        if(orderObject.pending_meter <= 0){
            status : "complete"
        }
     
        await models.gray_orders.update(orderObject, {
            where : 
            {id : value.order_id},
            transaction
        })


        const openingProductionStock = await models.opening_production_stocks.findOne({
            where : {
                company_id,
                quality_id : value.quality_id
            }
        })

        if(openingProductionStock) {
            await models.opening_production_stocks.update({
               sold_meter : Number(openingProductionStock.sold_meter ?? 0) + value.total_meter,
               sold_taka : Number(openingProductionStock.sold_taka ?? 0) + value.production_details.length
            }, {
              where : {
                company_id,
                quality_id : value.quality_id}
            })
        }
    }


    for(let detail of value.production_details) {
        console.log("machine not found", machine)
        if(+(machine.no_of_machines) < +(detail.machine_no)) {
            throw new ApiError(404, "machine not found")
        }

        // todo : create entry in production table and if order id is there then defualt status become insold

        const average = (Number(detail.weight) * 100)/ Number(detail.meter)
        const productionObject =  {
            machine_name: value.machine_name,
            quality_id: value.quality_id,
            production_date: value.createdAt ,
            taka_no: detail.taka_no,
            meter: detail.meter,
            weight: detail.weight,
            machine_no: detail.machine_no,
            average: average,
            beam_load_id: 0,
            production_meter: null,
            pending_meter: null,
            pending_percentage: null,
            pis: null,
            grade: "A",
            is_stock : value.order_id ? false : true,
            status : value.order_id ? INHOUSE_PRODUCTION_STATUS.RECEIVED : INHOUSE_PRODUCTION_STATUS.IN_STOCK,
            sale_challan_id: sale_challan_id ? sale_challan_id : null,
        }

         const resProduction = await models.inhouse_production.create({
            ...productionObject,
            company_id,
            created_by: user_id
        }, {transaction})
    }
     

    await transaction.commit();
    res.locals.message = "opening production created successfully";
    res.status(200).json(new ApiResponse(200, req.body, "opening production created successfully"))
})

const getOpeningProductionById = catchAsync(async (req, res) => {
    const { company_id } = req.query
    const user_id = req.user.id
    const permission = await permissionController.checkPermissionGranted({
        sub_module: "opening-production",
        opration: "read",
        user_id,
        company_id
    })
    if(!permission){
        throw new ApiError(403, "You don't have permission to read opening production")  
    }

    const openingProduction = await models.opening_production.findOne({
        where : {
            id : req.params.id  
        },
        include : [{
            model : models.gray_orders,
        }, {
            model : models.vehicles,
        }]
    })
    if(!openingProduction) {
        throw new ApiError(404, "opening production not found")
    }

    res.status(200).json(new ApiResponse(200, openingProduction, "opening production found successfully"))
})

const getOpeningTakaOrderNo = catchAsync(async (req, res) => {
    const openingProduction = await models.opening_production.findOne({
        where : {
            company_id : req.query.company_id
        },
        order : [['taka_no', 'DESC']],
        attributes : ['taka_no','createdAt']
    })

    res.status(200).json(new ApiResponse(200, openingProduction, "opening production found successfully"))
})

const createOpeningProductionStock = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  const permission = await permissionController.checkPermissionGranted({
      sub_module: "opening-production-stock",
      opration: "create",
      user_id,
      company_id
  })
  if(!permission){
      throw new ApiError(403, "You don't have permission to create opening production")
  }

  const schema = Joi.object({
    quality_id : Joi.number().integer().required(),
    total_taka : Joi.number().required(),
    total_meter : Joi.number().required(),
    machine_name : Joi.string().required(),
  })

  const arraySchema = Joi.array().items(schema)

  const { error, value } = arraySchema.validate(req.body)

  if(error){
    throw new ApiError(400, error)
  }
   
  let transaction = await models.sequelize.transaction()
  
  for(let item of value){

    const openingProductionStockExist = await models.opening_production_stocks.findOne({
      where : {
        quality_id : item.quality_id,
        company_id
      },
      transaction
    })

    if(openingProductionStockExist){
       await models.opening_production_stocks.update({
         ...item
       }, {
         where : {
           quality_id : item.quality_id,
           company_id
         },
         transaction
       })
    }else{
      await models.opening_production_stocks.create({
        ...item,
        company_id,
        created_by : user_id
      }, {transaction})
    }
  }

  await transaction.commit()

  res.locals.message = "opening production stock updated successfully"
  res.status(200).json(new ApiResponse(200, req.body, "opening production stock updated successfully"))
})

const getOpeningProductionStock = catchAsync(async (req, res) => {
   const user_id = req.user.id
   const company_id = req.query.company_id

   const quality = await models.inhouse_quality.findAll({
     where : {
       company_id
     }, 
     include : [
      {
       model : models.opening_production_stocks,
       required : false
      }
    ]
   })

   res.status(200).json(new ApiResponse(200, quality, "opening production stock fetch successfully"))
})

const createTakaCutting = catchAsync(async (req, res) => {
    const { company_id } = req.query
    const user_id = req.user.id
    const permission = await permissionController.checkPermissionGranted({
        sub_module: "taka-cutting",
        opration: "create",
        user_id,
        company_id
    })
    if(!permission){
        throw new ApiError(403, "You don't have permission to create taka cutting")  
    }
     
    const takaTpCuttingsSchema = Joi.object({
        machine_name: Joi.string().required(),
        quality_id: Joi.number().integer().positive().required(),
        from_type: Joi.string().valid('taka(inhouse)', 'purchase/trading', 'job').optional(),
        to_type: Joi.string().valid('taka(inhouse)', 'purchase/trading', 'job').optional(),
        from_taka: Joi.number().optional(),
        to_taka: Joi.number().optional(),
        total_meter: Joi.number().precision(2).required(),
        total_weight: Joi.number().precision(2).required(),
        remark: Joi.string().optional(),
        is_taka_tp: Joi.boolean().optional().default(false),
        is_sample_cutting: Joi.boolean().optional().default(false),
        is_cut: Joi.boolean().optional().default(false),
        sr_number : Joi.string().optional().required(null),
      });

      let {value, error} = takaTpCuttingsSchema.validate(req.body);

       if(error) {
        throw new ApiError(400, error)
       }

       const sr_number = await models.taka_tp_cuttings.findOne({
        where : {
            sr_number : value.sr_number,
            company_id
        }
       })

       if(sr_number) {
        throw new ApiError(400, "SR number already exist. Please refresh.")
       }

       if(value.is_taka_tp && (!value.from_taka || !value.to_taka)) {
        throw new ApiError(400, "from_taka and to_taka are required")
       }

       if(value.quality_id) {
        const quality = await qualityMasterService.findOneInhouseQuality({
            where : {
                id : value.quality_id
            }
        })
        if(!quality) {
            throw new ApiError(404, "quality not found")
        }
       }
        
       let fromTakaDetail = null
       if(value.from_taka){
        fromTakaDetail = await validateRecordExistence(value.from_type, value.from_taka, company_id)
       }
       
       let toTakaDetail = null
       if(value.to_taka){
          toTakaDetail = await validateRecordExistence(value.to_type, value.to_taka, company_id)
       }

       value.to_taka_meter = toTakaDetail ? toTakaDetail.record.meter : 0
       value.from_taka_meter = fromTakaDetail ? fromTakaDetail.record.meter : 0
    
       const takaTpCutting = await models.taka_tp_cuttings.create({
         ...value,
         company_id,
         created_by: user_id,
       });


       if(fromTakaDetail) {
        await fromTakaDetail.model.update({
            meter : +fromTakaDetail.record.meter - value.total_meter
        }, {
            where : {
                id : fromTakaDetail.record.id
            }
        })

        if((+fromTakaDetail.record.meter - value.total_meter) <= 0) {
            await fromTakaDetail.model.destroy({
                where : {
                    id : fromTakaDetail.record.id
                }
            })
        }
       }

       if(toTakaDetail) {
        await toTakaDetail.model.update({
            meter: +(Number(value.total_meter) + Number(toTakaDetail.record.meter)),
            is_tp :  true
        }, {
            where : {
                id : toTakaDetail.record.id
            }
        })
       }

    res.locals.message = "Taka cutting created successfully"
    res.status(200).json(new ApiResponse(200, takaTpCutting, "taka cutting created successfully"))
})


const validateRecordExistence = async (fromType, fromTaka, company_id) => {
    const condition = { taka_no: fromTaka, company_id };
  
    let model;
    let errorMessage;
  
    switch (fromType) {
      case 'taka(inhouse)':
        model = models.inhouse_production;
        errorMessage = 'taka inhouse not found';
        break;
      case 'purchase/trading':
        model = models.purchase_challan_detail;
        errorMessage = 'purchase trading not found';
        break;
      case 'job':
        model = models.job_challan_detail;
        errorMessage = 'job not found';
        break;
      default:
        return; // No action needed for unrecognized types
    }
  
    const record = await model.findOne({ where: condition });
    if (!record) {
      throw new ApiError(404, errorMessage);
    }else{
        return { record, model }
    }
  };


  const deleteTakaCutting = catchAsync(async (req, res) => {
    const { company_id } = req.query;
    const { id } = req.params; // Assuming the ID of the cutting record to be deleted is passed as a URL parameter
    const user_id = req.user.id;

    // Check if the user has permission to delete taka cutting
    const permission = await permissionController.checkPermissionGranted({
        sub_module: "taka-cutting",
        opration: "delete",
        user_id,
        company_id
    });
    if (!permission) {
        throw new ApiError(403, "You don't have permission to delete taka cutting");
    }

    // Find the taka cutting record to be deleted
    const takaTpCutting = await models.taka_tp_cuttings.findOne({
        where: { id, company_id }
    });
    if (!takaTpCutting) {
        throw new ApiError(404, "Taka cutting not found");
    }

    // Revert changes made to from_taka and to_taka records
    if (takaTpCutting.from_taka) {
        const fromTakaDetail = await validateRecordExistence(takaTpCutting.from_type, takaTpCutting.from_taka, company_id);
        if (fromTakaDetail) {
            await fromTakaDetail.model.update({
                meter: +fromTakaDetail.record.meter + +(takaTpCutting.total_meter)
            }, {
                where: {
                    id: fromTakaDetail.record.id
                }
            });
        }
    }

    if (takaTpCutting.to_taka) {
        const toTakaDetail = await validateRecordExistence(takaTpCutting.to_type, takaTpCutting.to_taka, company_id);
        if (toTakaDetail) {
            await toTakaDetail.model.update({
                meter: +toTakaDetail.record.meter - +takaTpCutting.total_meter,
                is_tp: false
            }, {
                where: {
                    id: toTakaDetail.record.id
                }
            });
        }
    }

    // Delete the taka cutting record
    await models.taka_tp_cuttings.destroy({
        where: { id, company_id }
    });

    res.locals.message = "Taka cutting deleted successfully";
    res.status(200).json(new ApiResponse(200, null, "Taka cutting deleted successfully"));
});

const getTakaCuttingList = catchAsync(async (req, res) => {
    const { company_id } = req.query;
    const user_id = req.user.id;
    
    const {page, pageSize, sortOn, sortOrder, search, status, bill_status } = req.query;

    const condition = req.condition;
    if(search) {
        condition[Op.or] = [
          {
            from_taka: {
              [Op.like]: `%${search}%`,
            },
          },
          {
            to_taka: {
              [Op.like]: `%${search}%`,
            },
          },
        ];
    }

    if(status) {
        switch(status) {
            case "taka_tp":
                condition.is_taka_tp = true;
                break;
            case "sample_cutting":
                condition.is_sample_cutting = true;
                break;
            case "pis":
                condition.is_cut = true;
                break;
            default:
                break;
        }
    }


    if(bill_status) {
        condition.bill_status = bill_status 
    }

    const query = {
        where : condition,
        include: [
            {
            model : models.inhouse_quality    
        }], 
        distinct: true
    }

    const rows = await models.taka_tp_cuttings.findAll({
        ...query,
        order : [[sortOn || 'id', sortOrder || 'DESC']],
    });

   const paginationRow = rows.slice(page * pageSize, (page + 1) * pageSize);
   const row = []

   for(let item of paginationRow){
      let from_in_stock = null;
      let to_in_stock = null;
      
      switch(item.from_type){
          case 'job':
          const jobDetail = await models.sequelize.query(`
            SELECT taka_no, in_stock FROM job_challan_detail where company_id = ${company_id} and taka_no = ${item.from_taka}
          `, {
            type: models.sequelize.QueryTypes.SELECT, 
            raw: true
          })
          if (jobDetail?.length == 0 ){
            from_in_stock = false ; 
          } else {
            from_in_stock = jobDetail[0]?.in_stock ; 
          }
          break;
          case 'purchase/trading':
          const purchaseDetail = await models.sequelize.query(`
            SELECT taka_no, in_stock FROM purchase_challan_detail where company_id = ${company_id} and taka_no = ${item.from_taka}
          `, {
            type: models.sequelize.QueryTypes.SELECT, 
            raw: true
          })
          if (purchaseDetail?.length == 0){
            from_in_stock = false
          } else {
            from_in_stock = purchaseDetail[0]?.in_stock
          }
          break;
         case 'taka(inhouse)':
          const production = await models.sequelize.query(`
            SELECT taka_no, is_stock FROM inhouse_production WHERE company_id = ${company_id} and taka_no = ${item.from_taka}  ; 
          `,{
            type: models.sequelize.QueryTypes.SELECT, 
            raw: true
          })
          if (production?.length == 0){
            from_in_stock = false
          } else {
            from_in_stock = production[0]?.is_stock 
          }
         break;
         default :
            
      } 

      switch(item.to_type){
         case 'job':
         const jobDetail = await models.sequelize.query(`
            SELECT taka_no, in_stock FROM job_challan_detail where company_id = ${company_id} and taka_no = ${item.to_taka}
          `, {
          type: models.sequelize.QueryTypes.SELECT, 
          raw: true
        })
        if (jobDetail?.length == 0 ){
          to_in_stock = false ; 
        } else {
          to_in_stock = jobDetail[0]?.in_stock ; 
        }
         break;
         case 'purchase/trading':
         const purchaseDetail = await models.sequelize.query(`
            SELECT taka_no, in_stock FROM purchase_challan_detail where company_id = ${company_id} and taka_no = ${item.to_taka}
          `, {
            type: models.sequelize.QueryTypes.SELECT, 
            raw: true
          })
          if (purchaseDetail?.length == 0){
            to_in_stock = false
          } else {
            to_in_stock = purchaseDetail[0]?.in_stock
          }
         break;
         case 'taka(inhouse)':
          const production = await models.sequelize.query(`
            SELECT taka_no, is_stock FROM inhouse_production WHERE company_id = ${company_id} and taka_no = ${item.to_taka}  ; 
          `,{
            type: models.sequelize.QueryTypes.SELECT, 
            raw: true
          })
          if (production?.length == 0){
            to_in_stock = false
          } else {
            to_in_stock = production[0]?.is_stock 
          }
         break;
         default :
      } 

      row.push({
        ...item.dataValues,
        from_in_stock,
        to_in_stock
      })
   }

   const acc = rows.reduce((acc, row) => {
        acc.total_meter += Number(row.total_meter);
        return acc;
    }, { total_meter: 0 });

    const count = await models.taka_tp_cuttings.count(query);
    res.status(200).json(new ApiResponse(200, {row, count, ...acc}, "Taka cutting list fetch successfully"));
})

const getTakaCuttingBySrNo = catchAsync(async (req, res) => {
    const { company_id } = req.query;   
    const condition = { 
        company_id
    }

    const row = await models.taka_tp_cuttings.findOne({ where: condition, order: [['id', 'DESC']] , attributes: ['sr_number']});

    res.status(200).json(new ApiResponse(200, row?.sr_number, "Taka cutting fetch successfully"));
})


const foldingProductionCreate = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  
  const permission = await permissionController.checkPermissionGranted({
      sub_module: "folding-production",
      opration: "create",
      user_id,
      company_id
  });

  if (!permission) {
      throw new ApiError(403, "You don't have permission to create folding production");
  }

  const takaDetailSchema = Joi.object({
    createdAt : Joi.string().required(),
    user_id : Joi.number().required(),
    day_meter : Joi.number().optional(),
    night_meter : Joi.number().optional(),
  })

  const foldingProductionSchema = Joi.object({
    folding_user_id : Joi.number().required(),
    machine_name : Joi.string().required(),
    machine_no : Joi.string().required(),
    taka_no : Joi.string().required(),
    quality_id : Joi.number().required(),
    beam_no : Joi.string().required(),
    beam_load_id : Joi.number().required(),
    pending_meter : Joi.number().required(),
    createdAt : Joi.date().optional(),
    grade : Joi.string().required(),
    generate_qr_code : Joi.boolean().required(),
    weight : Joi.number().required(),
    average : Joi.number().required(),
    meter : Joi.number().required(),
    extra_meter : Joi.number().required(),
    is_tp : Joi.boolean().required(),
    pis : Joi.number().required(),
    notes : Joi.string().required(),
    taka_details : Joi.array().items(takaDetailSchema)   
  })
  const { error, value } = foldingProductionSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error);
  }
  value.old_meter = value.meter
  value.old_weight = value.weight
  value.old_average = value.average

  const existBeam = await models.loaded_beams.findOne({
    where : {
        id : value.beam_load_id,
        status : 'running',
        company_id
    }
  })

    if(!existBeam){
        return res.status(400).json({
          success : false,
          message : 'Beam Load is not running'
        })
    }

    if(existBeam.pending_meter <= 0){
       throw new ApiError(400, "Beam Load is not running as we have no pending meter")
    }

  const production = await models.inhouse_production.create({
    ...value,
    is_stock : true,
    company_id,
    is_folding : true,
    status : INHOUSE_PRODUCTION_STATUS.IN_STOCK,
    created_by: user_id,
  });

  for(let takaDetail of value.taka_details){
    const foldingReport = await models.folding_users_reports.create({
      ...takaDetail,
      company_id : company_id,
      created_by : user_id,
      machine_name : value.machine_name,
      taka_no : value.taka_no,
      machine_no : value.machine_no,
      beam_load_id : value.beam_load_id,
      quality_id : value.quality_id,
      inhouse_production_id : production.id
    })
  }
  let pendingMeter = Number(existBeam.pending_meter) - (Number(value.meter) - Number(value.extra_meter))

  await models.loaded_beams.update({
    pending_meter : pendingMeter
  }, {
    where : {
        id : value.beam_load_id
    }
  })

  res.locals.message = "Folding production created successfully";
  res.status(200).json(new ApiResponse(200, null, "Folding production created successfully"));
})

const getFoldingProductionList = catchAsync(async (req, res) => {
  const { company_id } = req.query;
  const user_id = req.user.id;
  const { machine_name, machine_no, production_taka_id, from , to} = req.query
  const {page, pageSize} = req.query

  let order = [['createdAt', 'DESC']]

  let condition = {
     company_id
  }

  if(from && to){
    condition.createdAt = createDateRange(from, to)
  }

  if(production_taka_id)
    condition.inhouse_production_id = production_taka_id


  if(machine_name && machine_no){
    condition.machine_name = machine_name
    condition.machine_no = machine_no
  }

  let query = {
    where : condition,
    include : [{
      model : models.users,
      include : [{
        model : models.employers
      }]
    }],
    order
  }
  if(page && pageSize){
   query = pagination(query, {page, pageSize})
  }
  
  const folding_details = await models.folding_users_reports.findAll(query)
  const count = await models.folding_users_reports.count({
    where : condition
  })

  res.status(200).json(new ApiResponse(200, {folding_details, count}, "Folding production list fetch successfully"));
})


const updateFoldingProduction = catchAsync(async (req, res) => {
  const user_id = req.user.id;
  const company_id = req.query.company_id;
  
  const permission = await permissionController.checkPermissionGranted({
      sub_module: "folding-production",
      opration: "update",
      user_id,
      company_id
  });

  if (!permission) {
      throw new ApiError(403, "You don't have permission to update folding production");
  }
   
  const schema = Joi.object({
    id : Joi.number().required(),
    user_id : Joi.number().required(),
    createdAt : Joi.string().required(),
    day_meter : Joi.number().optional(),
    night_meter : Joi.number().optional(),
  })

  const arraySchema = Joi.array().items(schema)
   
  const { error, value } = arraySchema.validate(req.body);

  if(error){
    throw new ApiError(400, error);
  }
  
  for(let v of value){
    await models.folding_users_reports.update({
      ...v
    }, {
      where : {
          id : v.id,
          company_id
      }
    })
  }

  res.locals.message = "Employ average report updated successfully";
  res.status(200).json(new ApiResponse(200, null, "Folding production updated successfully"));
})

const getMonthlyProductionReport = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id
  const month = req.query.month
  const machine_name = req.query.machine_name

  // permission = monthly-production-report

  if(!month || !machine_name){
    return res.status(200).json(new ApiResponse(200, null, "pass month data"));
  }
   
  const montly_report = await models.sequelize.query(`
    SELECT 
        iq.quality_name,
        iq.quality_group,
        iq.id AS quality_id,
        SUM(fur.day_meter) AS total_day_meter,
        SUM(fur.night_meter) AS total_night_meter,
        COUNT(fur.machine_no) AS machine
    FROM 
        folding_users_reports fur
    JOIN 
        inhouse_quality iq 
        ON fur.quality_id = iq.id
    WHERE 
        DATE_FORMAT(fur.createdAt, '%m-%Y') = "${month}" 
        AND fur.deletedAt IS NULL                       
        AND fur.machine_name = "${machine_name}"   
        AND fur.company_id = "${company_id}"   
    GROUP BY 
        iq.quality_name, 
        iq.quality_group, 
        iq.id,
        fur.machine_no
    ORDER BY 
        iq.quality_name;
    `, {
    type: models.sequelize.QueryTypes.SELECT
  })

  res.status(200).json(new ApiResponse(200, montly_report, "Monthly production report fetch successfully"));
})

const inhouseProductionStock = catchAsync(async (req, res) => {
  const company_id = req.query.company_id
  const user_id = req.user.id

  const quality = await models.inhouse_quality.findAll({
    where : {
      company_id
    }
  })

  let report = []

  for(let q of quality){   
    const productionTaka = await models.inhouse_production.findAll({
      where : {
        quality_id : q.id,
        [Op.or] : [{
          status : INHOUSE_PRODUCTION_STATUS.IN_STOCK
        }, {is_stock : true}],
        company_id
      }
    })

    const total_taka = productionTaka?.length
    const total_tp = productionTaka?.reduce((total, curr) => {
       if(curr.is_tp){
         return total + 1
       }
       return total
    }, 0)

    const grade_wise_summary = productionTaka.reduce((acc, curr) => {
      let grade = curr.grade;
      let is_tp = curr.is_tp

      if(!grade){
        grade = "A"
      }
    
      if (acc[grade]) {
        if(is_tp){
          acc[grade].total_tp += 1
        }
        acc[grade].total_taka += 1; // Increment the count of taka
        acc[grade].total_meter += Number(curr.meter); // Add to the total meter
      } else {
        acc[grade] = {
          total_taka: 1, // Initialize count of taka
          total_meter: Number(curr.meter), // Initialize total meter
          total_tp : 0
        };
        if(is_tp){
          acc[grade].total_tp += 1
        }
      }
    
      return acc;
    }, {});
   
    const total_weight = productionTaka?.reduce((total, curr) => {
      return total + Number(curr.weight)
    }, 0)
    
    report.push({
      quality : q,
      total_taka,
      total_tp,
      total_weight,
      grade_wise_summary
    })

  }

  res.status(200).json(new ApiResponse(200, report, "Quality list fetch successfully"));
})

const createProductionStock = catchAsync(async (req, res) => {
  const company_id = req.query.company_id
  const user_id = req.user.id

  const quality = await models.inhouse_quality.findAll({
    where : {
      company_id
    }
  })

  let report = []

  for(let q of quality){   
    const productionTaka = await models.inhouse_production.findAll({
      where : {
        quality_id : q.id,
        [Op.or] : [{
          status : INHOUSE_PRODUCTION_STATUS.IN_STOCK
        }, {
          is_stock : true
        }
      ],
        company_id
      }
    })

    const opening_production = await models.opening_production_stocks.findOne({
      where : {
        quality_id : q.id,
        company_id
      }
    })

    let total_meter = 0
    let total_taka = 0 

    if(opening_production){
      total_meter = opening_production.total_meter - opening_production.sold_meter
      total_taka = opening_production.total_taka - opening_production.sold_taka
    }

    total_taka = total_taka + productionTaka?.length
    total_meter = total_meter + productionTaka?.reduce((total, curr) => {
      return total + Number(curr.meter)
    }, 0)


    const grade_wise_summary = productionTaka.reduce((acc, curr) => {
      let grade = curr.grade;
      let is_tp = curr.is_tp

      if(!grade){
        grade = "A"
      }
    
      if (acc[grade]) {
        if(is_tp){
          acc[grade].total_tp += 1
        }
        acc[grade].total_taka += 1; // Increment the count of taka
        acc[grade].total_meter += Number(curr.meter); // Add to the total meter
      } else {
        acc[grade] = {
          total_taka: 1, // Initialize count of taka
          total_meter: Number(curr.meter), // Initialize total meter
          total_tp : 0
        };
        if(is_tp){
          acc[grade].total_tp += 1
        }
      }
    
      return acc;
    }, {});
  

    const rework_production_taka = await models.inhouse_production.findAll({
      where : {
        quality_id : q.id,
        status : INHOUSE_PRODUCTION_STATUS.REWORK,
        company_id
      }
    })

    const rework_taka = rework_production_taka?.length
    const rework_meter = rework_production_taka?.reduce((total, curr) => {
      return total + Number(curr.meter)
    }, 0)


    const grade_wise_rework_summury = rework_production_taka.reduce((acc, curr) => {
      let grade = curr.grade;
      let is_tp = curr.is_tp

      if(!grade){
        grade = "A"
      }
    
      if (acc[grade]) {
        if(is_tp){
          acc[grade].total_tp += 1
        }
        acc[grade].total_taka += 1; // Increment the count of taka
        acc[grade].total_meter += Number(curr.meter); // Add to the total meter
      } else {
        acc[grade] = {
          total_taka: 1, // Initialize count of taka
          total_meter: Number(curr.meter), // Initialize total meter
          total_tp : 0
        };
        if(is_tp){
          acc[grade].total_tp += 1
        }
      }
    
      return acc;
      }, {})

    const running_machine = await models.loaded_beams.findAll({
      where : {
        quality_id : q.id,
        company_id,
        status : 'running'
      }
    })
       
    report.push({
      quality : q,
      total_taka,
      total_meter,
      grade_wise_summary,
      rework_taka,
      rework_meter,
      running_machines : running_machine?.length,
      grade_wise_rework_summury
    })
  }

  res.status(200).json(new ApiResponse(200, report, "Quality list fetch successfully"));
})

module.exports = {
    createProductionInhouse,
    updateProductionInhouse,
    getProductionInhouseList,
    getProductionInhouseById,
    deleteProductionInhouse,
    createOpeningProduction,
    getOpeningProductionById,
    getLastTakaNo,
    createTakaCutting,
    deleteTakaCutting,
    getTakaCuttingList,
    getInhouseProductionByTakaNo,
    getTakaCuttingBySrNo,
    getOpeningTakaOrderNo,
    foldingProductionCreate,
    getFoldingProductionList,
    updateFoldingProduction,
    getMonthlyProductionReport,
    createOpeningProductionStock,
    getOpeningProductionStock,
    inhouseProductionStock,
    createProductionStock
}