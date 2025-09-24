const catchAsync = require("../../utils/catchAsync");
const models = require("../../models");
const permissionController  = require("../permission.controller");
const { jobService, permissionService, yarnStockCompanyService, qualityMasterService, userService, vehicleService, orderMasterService } = require("../../services");
const { ApiResponse } = require("../../utils/apiResponse");
const pagination = require("../../utils/pagination");
const Joi = require("joi");
const ApiError = require("../../utils/apiError");
const { Op, where } = require("sequelize");
const { INHOUSE_PRODUCTION_STATUS } = require("../../constants/vars");
const { createDateRange } = require("../../utils/fromAndToParser");
const { map, cond } = require("lodash");

const createJobBeamReceive = catchAsync(async (req, res) => {
    const t = await models.sequelize.transaction()
    const user_id = req.user.id
    const company_id = req.query.company_id
     
    const permission = await permissionController.checkPermissionGranted({
        sub_module: 'job-beam-receive',
        opration: "create",
        user_id,
        company_id
    })

    if (!permission) {
        throw new ApiError(403, "You don't have permission to create job beam receive");
    }

    const jobBeamReceiveSchema = Joi.object({
        machine_name: Joi.string().required(),
        quality_id: Joi.number().integer().required(),
        supplier_id: Joi.number().integer().required(),
        challan_no: Joi.string().required(),
        challan_beam_type: Joi.string().valid('pasarela (primary)', 'non pasarela (primary)', 'non pasarela (secondary)').required(),
        receive_date: Joi.date().required(),
        is_beam_stock_added: Joi.boolean().default(false),
        job_beam_details: Joi.array().items(Joi.object({
            beam_no: Joi.string().optional(),
            supplier_beam_no: Joi.string().required(),
            tars: Joi.number().integer().required(),
            pano: Joi.number().integer().required(),
            taka: Joi.number().integer().required(),
            meter: Joi.number().integer().required()
          }))
      });

    const { error, value } = jobBeamReceiveSchema.validate(req.body)

    if (error) {
        throw new ApiError(400, error)
    }

    const exist = await models.job_beam_receive.findOne({
        where : {
            challan_no : value.challan_no,
            company_id
        }
    })

    if(exist){
        throw new ApiError(400, "Challan no already exist")
    }

    for(let beam of value.job_beam_details){
        const existBeam = await models.job_beam_receive.findOne({
            where : {
                company_id
            },
            include : [{
                model : models.job_beam_receive_details,
                where : {
                    beam_no : beam.beam_no
                }
            }]
        })

        if(existBeam){
            throw new ApiError(400, `Beam no duplication : ${beam.beam_no}`)
        }
    }

    const numberOfBeamInCompany = await jobService.countJobBeamReceive({ where: { company_id }, include: [{ model: models.job_beam_receive_details }] })
    
    console.log(numberOfBeamInCompany)
    const jobBeamReceive = await jobService.createJobBeamReceive({...value, company_id , created_by : user_id}, t)
    
    let job_beam_details = []
    let count = 1
    for(let detail of value.job_beam_details){
       const res = await jobService.createJobBeamReceiveDetails({...detail, is_beam_stock_added : value.is_beam_stock_added , job_beam_receive_id : jobBeamReceive.dataValues.id}, t)
       
        await models.loaded_beams.create({
            machine_name : value.machine_name,
            quality_id : value.quality_id,
            jbn_id : res.id,
            created_by : user_id,
            company_id : company_id,
            is_beam_stock_added : value.is_beam_stock_added,
            status : value.challan_beam_type == "pasarela (primary)" ? "pasarela" : "non-pasarela",
            is_secondary : value.challan_beam_type == "non pasarela (secondary)" ? true : false
          },{transaction : t})
    
       job_beam_details.push(res.dataValues)
    }
    await t.commit();
    res.locals.message = "Job beam receive created successfully";
    return res.status(201).json(new ApiResponse(201, {...jobBeamReceive.dataValues, job_beam_details}, "Job beam receive created successfully"))
})

const updateJobBeamReceive = catchAsync(async (req, res) => {
    const t = await models.sequelize.transaction()
    const user_id = req.user.id
    const company_id = req.query.company_id
     
    const permission = await permissionController.checkPermissionGranted({
        sub_module: 'job-beam-receive',
        opration: "update",
        user_id,
        company_id
    })

    if (!permission) {
        throw new ApiError(403, "You don't have permission to create job beam receive");
    }

    const jobBeamReceiveSchema = Joi.object({
        machine_name: Joi.string().optional(),
        quality_id: Joi.number().integer().optional(),
        supplier_id: Joi.number().integer().optional(),
        challan_no: Joi.string().optional(),
        challan_beam_type: Joi.string().valid('pasarela (primary)', 'non pasarela (primary)', 'non pasarela (secondary)').optional(),
        receive_date: Joi.date().optional(),
        job_beam_details: Joi.array().items(Joi.object({
            beam_no: Joi.string().optional(),
            supplier_beam_no: Joi.string().required(),
            tars: Joi.number().integer().required(),
            pano: Joi.number().integer().required(),
            taka: Joi.number().integer().required(),
            meter: Joi.number().integer().required(),
            id : Joi.number().integer().optional()
          })).optional(),
        deleted_beam_detail_ids : Joi.array().items(Joi.number().integer()).optional().allow(null)
      });

    const { error, value } = jobBeamReceiveSchema.validate(req.body)

    if (error) {
        throw new ApiError(400, error)
    }

    let job_beam_details = []
    let recive = await models.job_beam_receive.findOne({ where : { id : req.params.id }})
    if(value.job_beam_details){
         
        await jobService.deleteJobBeamReceiveDetails({ where : { id : { [Op.in] : value.deleted_beam_detail_ids || [] }} }, t)
        await models.loaded_beams.destroy({ where : { jbn_id : {[Op.in] : value.deleted_beam_detail_ids } } }, { transaction : t })
        
        for(let detail of value.job_beam_details){
            let res;
            if(!detail.id){
                res = await jobService.createJobBeamReceiveDetails({...detail,job_beam_receive_id : req.params.id}, t)

                await models.loaded_beams.create({
                    machine_name : recive.machine_name,
                    quality_id : recive.quality_id,
                    jbn_id : res.id,
                    created_by : recive.created_by,
                    company_id : recive.company_id,
                    status : recive.challan_beam_type == "pasarela(primary)" ? "pasarela" : "non-pasarela",
                    is_secondary : recive.challan_beam_type == "non pasarela (secondary)" ? true : false
                  },{transaction : t})

            }else{
                res = await models.job_beam_receive_details.update({...detail,job_beam_receive_id : req.params.id},{
                    where : { id : detail.id }
                }, t)
            }
            job_beam_details.push(res.dataValues)
        }

    }
    
    const jobBeamReceive = await jobService.updateJobBeamReceive({...value},{where : { id : req.params.id }}, t)
    await t.commit();
    res.locals.message = "Job beam updated successfully";
    return res.status(201).json(new ApiResponse(200, undefined , "Job beam updated successfully"))
})

const getJobBeamReceiveList = catchAsync(async (req, res) => {
  let {page = 0, pageSize = 10, sortOn, sortOrder , machine_name , quality_id , supplier_id , beam_type, company_id } = req.query
  let condition = {company_id}
  
  if(machine_name){
    condition.machine_name = machine_name
  }

  if(quality_id){
    condition.quality_id = quality_id
  }

  if(supplier_id){
    condition.supplier_id = supplier_id
  }

  if(beam_type){
    condition.challan_beam_type = beam_type
  }
  
  sortOn = sortOn ? sortOn : "id"
  sortOrder = sortOrder ? sortOrder : "DESC"
  
  let order = [[sortOn, sortOrder]]

  let query = {
      where : condition,
      include : [
        { model : models.job_beam_receive_details }, 
        { model : models.inhouse_quality }, 
        { model : models.users , as : 'supplier' , include : [{ model : models.supplier }] },
      ],
      distinct : true
  }
  
  const row = await jobService.getJobBeamReceiveList({...query, order})
  const count = await jobService.countJobBeamReceive(query)

  let startIndex =  page * pageSize
  let endIndex = startIndex + pageSize

  let rows = row.slice(startIndex, endIndex)

  let { total_taka, total_meter, total_beams } = rows.reduce((acc, curr) => {
      acc.total_beams += curr?.job_beam_receive_details?.length || 0

      for(let beam of curr?.job_beam_receive_details){
          acc.total_taka += Number(beam.taka)
          acc.total_meter += Number(beam.meter)
      }
    return acc
  }, { total_taka: 0, total_meter: 0, total_beams: 0 })

  return res.status(200).json(new ApiResponse(200, { rows, count, total_taka, total_meter, total_beams }, "Job beam receive created successfully"))
})

const getJobBeamReceiveById = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    
    const condition = {
        id : req.params.id,
        company_id
    }

    const job_beam_receive = await jobService.getJobBeamReceiveById({
        where : condition,
        include : [
             {
                attributes : {
                    include : [
                        [models.Sequelize.literal(`(
                            SELECT EXISTS (
                                SELECT 1 
                                FROM loaded_beams 
                                WHERE loaded_beams.jbn_id = job_beam_receive_details.id
                                  AND (loaded_beams.status = 'running' OR loaded_beams.status = 'primary(advance)') 
                            )
                        )`), "is_running"]]
                },
                 model : models.job_beam_receive_details 
            }, 
            { model : models.inhouse_quality }, 
            { model : models.users , as : 'supplier' , include : [{ model : models.supplier }] },
        ]
    })

    res.status(200).json(new ApiResponse(200, job_beam_receive, "Job beam receive created successfully"))
})

const getLastJobBeamReceiveNo = catchAsync(async (req, res) => {
    const beam_type = req.query.beam_type
    if(!beam_type) {
        throw new ApiError(400, "Beam type is required")
    }
    const result = await models.job_beam_receive_details.findOne({
        include: [{
          model: models.job_beam_receive,
          where: { challan_beam_type: beam_type !== "non pasarela (secondary)"
                  ? { [Op.in]: ["pasarela (primary)", "non pasarela (primary)"] }
                  : beam_type, // Directly assign if the condition is false
              company_id: req.query.company_id },
          required: true
        }],
        order: [[ 'id', 'DESC' ]], // Adjust 'createdAt' to your timestamp column
      });
    res.status(200).json(new ApiResponse(200, result ? result.beam_no : null, "Recive size beam order no fetch successfully"))
})

const createJobYarnSent = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    
    const permission = await permissionController.checkPermissionGranted({
        sub_module: 'job-yarn-sent',
        opration: "create",
        user_id,
        company_id
    })

    if (!permission) {
        throw new ApiError(403, "You don't have permission to create job beam receive");
    }

    const t = await models.sequelize.transaction();

    const jobYarnSentSchema = Joi.object({
        sent_date: Joi.date().required(),
        quality_id: Joi.number().integer().positive().required(),
        supplier_id: Joi.number().integer().positive().required(),
        challan_no: Joi.string().required(),
        vehicle_id: Joi.number().integer().positive().required(),
        delivery_charge: Joi.number().positive().required(),
        power_cost: Joi.number().positive().required(),
        job_yarn_sent_details: Joi.array().items(Joi.object({
            yarn_company_id: Joi.number().integer().required(),
            current_stock: Joi.number().required(),
            cartoon: Joi.number().integer().required(),
            kg: Joi.number().positive().required(),
            remaining_stock: Joi.number().required()
          })).required()
    })
    
    const {value, error} = jobYarnSentSchema.validate(req.body)

    if(error){
        throw new ApiError(401, error)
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

    if(value.party_id){
        const party = await userService.findOneUser({
            where : {
                id : value.party_id,
                company_id
            }
        })

        if(!party){
            throw new ApiError(404, "party not found")            
        }
    }

    if(value.vehicle_id){
        const vehicle = await userService.findOneUser({
            where : {
                id : value.vehicle_id,
                company_id
            }
        })

        if(!vehicle){
            throw new ApiError(404, "vehicle not found")
        }
    }

    const jobYarnSent = await jobService.createJobYarnSent({
        ...value,
        company_id,
        created_by : user_id
    }, t)
    
    let details = []
    for(let detail of value.job_yarn_sent_details){
        if(detail.yarn_company_id){
            const yarnCompany = await yarnStockCompanyService.findOneYarnCompany({
                where : {
                    id : detail.yarn_company_id,
                    company_id
                }
            })
    
            if(!yarnCompany){
                throw new ApiError(404, "yarn company not found")
            }
        }

        const detailRes = await jobService.createJobYarnSentDetails({
            ...detail,
            yarn_company_id : detail.yarn_company_id ,
            job_yarn_sent_id : jobYarnSent.id
        })

        details.push(detailRes)

        yarnStockReport = await yarnStockCompanyService.updateYarnStockReport(
            { current_stock : detail.remaining_stock },
            {
              where: {
                yarn_company_id: detail.yarn_company_id,
              },
            },
            t
          );
    }
     
    await t.commit();
    res.locals.message = "Yarn sent created successfully";
    return res.status(200).json(new ApiResponse(200, {...jobYarnSent.dataValues, job_yarn_sent_details : details}, "Yarn sent created successfully"));
})

const updateJobYarnSent = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    
    const permission = await permissionController.checkPermissionGranted({
        sub_module: 'job-yarn-sent',
        opration: "update",
        user_id,
        company_id
    })

    if (!permission) {
        throw new ApiError(403, "You don't have permission to create job beam receive");
    }

    const t = await models.sequelize.transaction();

    const jobYarnSentSchema = Joi.object({
        sent_date : Joi.date().optional(),
        vehicle_id: Joi.number().integer().positive().required(),
        delivery_charge: Joi.number().positive().required(),
        quality_id : Joi.number().integer().positive().required(),
        supplier_id : Joi.number().integer().positive().required(),
        power_cost: Joi.number().positive().required(),
        challan_no : Joi.string().optional(),
        job_yarn_sent_details: Joi.array().items(Joi.object({
            yarn_company_id: Joi.number().integer().required(),
            current_stock: Joi.number().required(),
            cartoon: Joi.number().integer().required(),
            kg: Joi.number().positive().required(),
            remaining_stock: Joi.number().required()
          })).optional()
    })
    
    const {value, error} =  jobYarnSentSchema.validate(req.body)

    if(error){
        throw new ApiError(401, error)
    }


    if(value.vehicle_id){
        const vehicle = await userService.findOneUser({
            where : {
                id : value.vehicle_id,
                company_id
            }
        })

        if(!vehicle){
            throw new ApiError(404, "vehicle not found")
        }
    }

    const jobYarnSent = await jobService.updateJobYarnSent({
        ...value
    }, {where : { id : req.params.id}}, t)
    
    let details = []
    if(value.job_yarn_sent_details){
         await jobService.deleteJobYarnSentDetails({where : {
             job_yarn_sent_id : req.params.id
         }}, t)
        for(let detail of value.job_yarn_sent_details){
            if(detail.yarn_company_id){
                const yarnCompany = await yarnStockCompanyService.findOneYarnCompany({
                    where : {
                        id : detail.yarn_company_id,
                        company_id
                    }
                })
        
                if(!yarnCompany){
                    throw new ApiError(404, "yarn company not found")
                }
            }
    
            const detailRes = await jobService.createJobYarnSentDetails({
                ...detail,
                job_yarn_sent_id : req.params.id
            })
    
            details.push(detailRes)
    
            yarnStockReport = await yarnStockCompanyService.updateYarnStockReport(
                { current_stock : detail.remaining_stock },
                {
                  where: {
                    yarn_company_id: detail.yarn_company_id,
                  },
                },
                t
              );
        }
    }
    
     
    await t.commit();
    res.locals.message = "Yarn sent updated successfully";
    return res.status(200).json(new ApiResponse(200, {...jobYarnSent.dataValues, job_yarn_sent_details : details}, "Yarn sent updated successfully"));
})

const getJobYarnSentList = catchAsync(async (req, res) => {
   let {page , pageSize , sortOn , sortOrder , quality_id , supplier_id , vehicle_id , company_id, supplier_name} = req.query
   
   let condition = { company_id }
   let supplierCondition = {}
   if(quality_id){
       condition.quality_id = quality_id
   }

   if(supplier_id){
       condition.supplier_id = supplier_id
   }

   if(supplier_name){
       supplierCondition.supplier_name = supplier_name
   }

   if(vehicle_id){
       condition.vehicle_id = vehicle_id
   }
   
   let query = {
       where : condition,
       include : [
        {
            model : models.job_yarn_sent_details,
            include : [
                {
                    model : models.yarn_stock_company
                }
            ]
        },
        {
            model : models.inhouse_quality
        },
        {
            model : models.supplier,
            where : supplierCondition,
            required : supplier_name ? true : false,
            include : {
                model : models.users
            }
        },
        {
            model : models.users,
            as : "vehicle",
            include : {
                model : models.vehicles
            }
        },
        {
            model : models.companies
        }
    ],
    distinct : true
   }

   sortOn = sortOn ? sortOn : "id"
   sortOrder = sortOrder ? sortOrder : "DESC"
   let order = [[sortOn, sortOrder]]

   let rows = await jobService.getAllJobYarnSent(pagination({...query, order}, {page, pageSize}))
   let count = await jobService.countAllJobYarnSent(query)

   return res.status(200).json(new ApiResponse(200, {rows, count}, "job yarn sent fetch successfully"))
})

const getJobYarnSentById = catchAsync(async (req, res) => {
    const id = +req.params.id
    const company_id = req.query.company_id

    const jobYarnSent = await jobService.findOneJobYarnSent({
        where : {
            id, company_id
        },
        include : [
            {
                model : models.job_yarn_sent_details,
                include : [
                    {
                        model : models.yarn_stock_company
                    }
                ]
            },
            {
                model : models.inhouse_quality
            },
            {
                model : models.supplier,
                include : {
                    model : models.users
                }
            },
            {
                model : models.users,
                as : "vehicle",
                include : {
                    model : models.vehicles
                }
            }
        ]
    })

    if(!jobYarnSent){
        throw new ApiError(404, "job yarn sent not found")
    }

    return res.status(200).json(new ApiResponse(200, jobYarnSent, "job yarn sent fetch successfully"))
})

const deleteJobYarnSent = catchAsync(async (req, res) => {
    const id = +req.params.id
    const company_id = req.query.company_id
    const user_id = req.user.id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "job-yarn-sent",
        opration: "delete",
        user_id,
        company_id
    })

    if(!permission){
        throw new ApiError(403, "You don't have permission to delete yarn sent")
    }

    const t = await models.sequelize.transaction();

    const jobYarnSent = await jobService.findOneJobYarnSent({
        where : {
            id, company_id
        },
        include : [
            {
                model : models.job_yarn_sent_details
            }
        ]
    })

    if(!jobYarnSent){
        throw new ApiError(404, "job yarn sent not found")
    }

    if(jobYarnSent.job_yarn_sent_details.length > 0){
        for(let detail of jobYarnSent.job_yarn_sent_details){
            await yarnStockCompanyService.updateYarnStockReport(
                { current_stock : detail.remaining_stock + detail.current_stock },
                {
                  where: {
                    yarn_company_id: detail.yarn_company_id,
                  },
                },
                t
              );
        }
    }

    await jobService.deleteJobYarnSentDetails({
        where : {
            job_yarn_sent_id : id
        }  
    }, t)

    await jobService.deleteJobYarnSent({
        where : {
            id
        }
    },t)

    await t.commit();
    res.locals.message = "Yarn sent deleted successfully";
    return res.status(200).json(new ApiResponse(200, null, "Yarn sent deleted successfully"));
})

const getLastJobYarnSentChallanNo = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const user_id = req.user.id

    const yarnSent = await models.job_yarn_sent.findOne({
        where : {
            company_id
        },
        order : [['id', 'DESC']],
        attributes : ['challan_no']
    })

    return res.status(200).json(new ApiResponse(200, yarnSent?.challan_no , "Yarn sent fetch successfully"))
})
const createJobYarnStockReport = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const user_id = req.user.id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "job-yarn-stock-report",
        opration: "create",
        user_id,
        company_id
    })

    if(!permission){
        throw new ApiError(403, "You don't have permission to create yarn stock report")
    }

    const jobYarnStockReportSchema = Joi.object({
        supplier_name: Joi.string().required(),
        supervisor_id: Joi.number().integer().positive().required(),
        machine_name: Joi.string(),
        quality_id: Joi.number().integer().required(),
        gray_stock_meter: Joi.number().required(),
        taka: Joi.number().integer().required(),
        created_by: Joi.number().integer().required(),
        company_id: Joi.number().integer().required(),
        yarn_stock_total_kg: Joi.number().required(),
        remark: Joi.string().optional(),
        beam_stock: Joi.number().required()
    })

    const { value, error } = jobYarnStockReportSchema.validate(req.body);

    if (error) {
        throw new ApiError(401, error);
    }

    if(value.supervisor_id){
        const supervisor = await userService.findOneUser({
            where : {
                id : value.supervisor_id,
                company_id
            }
        })

        if(!supervisor){
            throw new ApiError(404, "supervisor not found")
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

    const jobYarnStockReport = await jobService.createJobYarnStockReport({...value, created_by : user_id, company_id})
    
    res.locals.message = "Job yarn stock report created successfully"
    res.status(200).json(new ApiResponse(200, jobYarnStockReport, "Job yarn stock report created successfully"))
})

const getJobYarnStockReportList = catchAsync(async (req, res) => {
    let {page, pageSize,company_id, sortOn, sortOrder, supplier_name } = req.query

    const condition = {company_id}
    const supplierCondition = {}

    sortOn = sortOn ? sortOn : 'id'
    sortOrder = sortOrder ? sortOrder : 'DESC'

    if(supplier_name){
        condition.supplier_name = { [Op.like]: `%${supplier_name}%` }
    }

    const query = {
        where: condition,
        include: [
            {
                model: models.users,
                as: 'supervisor'
            },
            {
                model: models.inhouse_quality
            }
        ]
    }

    const row = await jobService.findAllJobYarnStockReport({ ...query, order: [[sortOn, sortOrder]] })
    const count = await jobService.countAllJobYarnStockReport(query)
    

    const acc = row.reduce((acc, curr) => {
        acc.total_stock_meter += Number(curr.gray_stock_meter)
        acc.total_yarn_stock_kgs += Number(curr.yarn_stock_total_kg)
        acc.total_beam_stocks += Number(curr.beam_stock)
        return acc
    }, {
        total_stock_meter : 0,
        total_yarn_stock_kgs : 0,
        total_beam_stocks : 0
    })

    let rows = row.slice(page * pageSize, (page + 1) * pageSize)
    res.status(200).json(new ApiResponse(200, { rows, count, ...acc }, "Job yarn stock report fetched successfully"))
})

const createJobTaka = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const user_id = req.user.id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "job-taka",
        opration: "create",
        user_id,
        company_id
    })

    if(!permission){
        throw new ApiError(403, "You don't have permission to create yarn stock report")
    }
    const t = await models.sequelize.transaction();
    const jobTakaChallanSchema = Joi.object({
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
        job_challan_detail: Joi.array().items(
            Joi.object({
                taka_no: Joi.number().required(),
                meter: Joi.number().integer().required(),
                weight: Joi.number().precision(2).required(),
            })
        )
      }).unknown(true);

      const { value, error } = jobTakaChallanSchema.validate(req.body);

      if (error) {
        throw new ApiError(401, error);
      }

      const takaNumbers = value.job_challan_detail.map(item => item.taka_no);
      const uniqueTakaNumbers = new Set(takaNumbers);

        if (takaNumbers.length !== uniqueTakaNumbers.size) {
            throw new ApiError(400,"Duplicate taka_no values found in job_challan_detail.");
        }

      const existChllan = await models.job_taka_challan.findOne({ where : { challan_no : value.challan_no, company_id } })

      if(existChllan){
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
                order_type : "job"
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
    if(grayOrder_obj.pending_meter <= 0){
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
    
    const jobTaka = await jobService.createJobTaka({...value, company_id, created_by: user_id},t)
    let jobtakaDetail;
    if(value.job_challan_detail){
        jobtakaDetail = await jobService.createJobTakaDetails(value.job_challan_detail.map(detail => {
            return {
                ...detail,
                taka_challan_id : jobTaka.id,
                company_id
            }
        }), t)
    }

    await t.commit();
    res.locals.message = "Job taka created successfully"
    res.status(200).json(new ApiResponse(200, jobTaka, "Job taka created successfully"))
})

const updateJobTaka = catchAsync(async (req, res) => {
        const company_id = req.query.company_id
    const user_id = req.user.id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "job-taka",
        opration: "update",
        user_id,
        company_id
    })

    if(!permission){
        throw new ApiError(403, "You don't have permission to create yarn stock report")
    }
    const t = await models.sequelize.transaction();
    const jobTakaChallanSchema = Joi.object({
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
        job_challan_detail: Joi.array().items(
            Joi.object({
                taka_no: Joi.number().required(),
                meter: Joi.number().integer().required(),
                weight: Joi.number().precision(2).required(),
            })
        ).optional().allow(null)
      });

      const { value, error } = jobTakaChallanSchema.validate(req.body);

      if (error) {
        throw new ApiError(401, error);
      }

      // Check for job challan found or not 
      const JobTaka = await jobService.findOneJobTaka({
        where : {
            id : req.params.id,
            company_id
        },
      })

      // Check for supplier found or not 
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

      // Check for quality found or not 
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

      // Check for broker found or not 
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
            id : JobTaka.gray_order_id,
        }
    });

    // Check for grey order found or not 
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
        pending_taka : +value.pending_taka,
        pending_meter : +value.pending_meter,
        delivered_taka : +grayOrder.total_taka - +value.pending_taka,
        delivered_meter : +grayOrder.total_meter - +value.pending_meter
    }

    // total meter validation
    if(grayOrder_obj.pending_meter <= 0){
        grayOrder_obj.status = "complete"
    }

    if(grayOrder_obj.pending_meter > 0){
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
    

    const jobTaka = await jobService.updateJobTaka({...value},{
        where : {
            id : req.params.id,
        }
    },t)

    let jobtakaDetail;
    if(value.job_challan_detail){
        await jobService.deleteJobTakaDetails({where :{ taka_challan_id : req.params.id, company_id}})
        jobtakaDetail = await jobService.createJobTakaDetails(value.job_challan_detail.map(detail => {
            return {
                ...detail,
                taka_challan_id : req.params.id,
                company_id
            }
        }), t)
    }
    
    await t.commit();
    res.locals.message = "Job taka updated successfully"
    res.status(200).json(new ApiResponse(200, jobTaka, "Job taka updated successfully"))
})

const getJobTakaById = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    const id = req.params.id

    const condition = {
        company_id,
        id
    }

    const job_taka = await jobService.findOneJobTaka({
        where : condition,
        include : [
            {
                model : models.job_challan_detail,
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
    
    return res.status(200).json(new ApiResponse(200, job_taka, "Job taka fetch successfully"))
})

const getJobTakaList = catchAsync(async (req, res) => {
    let {page , pageSize , sortOn , sortOrder , from , to , search, quality_id , challan_no , order_no, supplier_id, bill_status, bill_no, is_paid,supplier_name, bill_id, bill_from, bill_to } = req.query

    let condition = req.condition
    let grayOrderCondition = {}
    let billCondition = {}
    let supplierCondition = {}

    if(bill_id){
        billCondition.id = bill_id
    }

    if(from && to) {
        condition.createdAt = createDateRange(from, to)
    }

    if(bill_from && bill_to) {
        billCondition.createdAt = createDateRange(bill_from, bill_to)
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

    if(challan_no){
        condition.challan_no = challan_no
    }

    if(order_no){
        grayOrderCondition.order_no = order_no
    }

    if(bill_status){
        condition.bill_status = bill_status
    }

    if(supplier_id){
        condition.supplier_id = supplier_id
    }

    if(supplier_name){
        supplierCondition.supplier_name = supplier_name
    }

    if(bill_no){
        billCondition.invoice_no= bill_no
    }

    if(is_paid){
        billCondition.is_paid = is_paid
    }

    sortOn = sortOn ? sortOn : "id"
    sortOrder = sortOrder ? sortOrder : "DESC"

    let order = [[sortOn, sortOrder]]

    let query = {
        where: condition,
        include : [
          {
              model : models.job_challan_detail,
          },
          {
              model : models.gray_orders,
              where : grayOrderCondition
          },
          {
              model : models.supplier,
              where : supplierCondition,
              required : Object.keys(supplierCondition).length ? true : false,  
              include : {
                model : models.users
              }
          },
          {
              model : models.users,
              as : "broker",
          },
          {
              model : models.inhouse_quality,
          },{
            model : models.job_taka_bills,
            required : Object.keys(billCondition).length ? true : false,
            where : billCondition
          }
      ],
      distinct: true,
      }

    const list = await jobService.getAllJobTaka({...query, order});
    const count = await jobService.countAllJobTaka(query);

    let startIndex = page * pageSize
    let endIndex = startIndex + pageSize
    let rows = list.slice(startIndex, endIndex)
    let {total_taka, total_meter, total_amount , total_net_amounts} = list.reduce((acc, curr) => {
        acc.total_taka += Number(curr.total_taka)
        acc.total_meter += Number(curr.total_meter)
        acc.total_amount += Number(curr?.job_taka_bills?.amount)
        acc.total_net_amounts += Number(curr?.job_taka_bills?.net_amount)
        return acc
    }, {
        total_taka : 0,
        total_meter : 0,
        total_amount : 0,
        total_net_amounts : 0
    }) 

    return res.status(200).json(new ApiResponse(200, {rows, count, total_taka, total_meter, total_amount , total_net_amounts}, "Job taka fetch successfully"))
})

const getJobTakaDetailList = catchAsync(async (req, res) => {
    let {page , pageSize , sortOn , sortOrder , from , to , search, quality_id , challan_no , order_no, in_stock, supplier_id, supplier_name, taka_no} = req.query
    
    let condition = req.condition
    let grayOrderCondition = {}
    let detailCondition = {}
    let supplierCondition = {}

    if(from && to) {
        condition.createdAt = createDateRange(from, to)
    }

    if(in_stock){
        detailCondition.in_stock = in_stock
    }

    if(taka_no){
        detailCondition.taka_no = taka_no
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

    sortOn = sortOn ? sortOn : "id"
    sortOrder = sortOrder ? sortOrder : "ASC"
    let order = [[sortOn, sortOrder]]

    if(supplier_id){
        supplierCondition.user_id = supplier_id
    }

    if(supplier_name){
        supplierCondition.supplier_name = supplier_name
    }

    let query = {
        where: detailCondition,
        include : [
          {
              model : models.job_taka_challan,
              where : condition,
              include : [
                {
                    model : models.gray_orders,
                    where : grayOrderCondition,
                    required : true
                },
                {
                    model : models.supplier,
                    where : supplierCondition,
                    include : {
                        model : models.users,
                    },
                    required : true
                },
                {
                    model : models.users,
                    as : "broker",
                },
                {
                    model : models.inhouse_quality,
                    required: true
                }
              ]
            },
            {
                model : models.sale_challans,
                required : false
            }   
        ]
    }

    const list = await jobService.getAllJobTakaDetails({...query, order});
    const count = await jobService.countAllJobTakaDetails(query);

    let startIndex = page * pageSize
    let endIndex = startIndex + pageSize

    let rows = list.slice(startIndex, endIndex)

    let {total_meters, total_weight} = list.reduce((acc, item) => {
        acc.total_meters += Number(item.meter)
        acc.total_weight += Number(item.weight)

        return acc
    },{
        total_meters : 0,
        total_weight : 0
    })

    return res.status(200).json(new ApiResponse(200, {rows, count, total_meters, total_weight}, "Job taka fetch successfully"))
})

const  deleteJobTaka = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    const id = req.params.id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "job-taka",
        opration: "delete",
        user_id,
        company_id
    })

    if(!permission){
        throw new ApiError(403, "You don't have permission to create yarn stock report")
    }

    const jobTaka = await jobService.findOneJobTaka({
        where : {
            id
        }
    })

    if(!jobTaka){
        throw new ApiError(404, "Job taka not found")
    }

    const grayOrder = await orderMasterService.findOneGrayOrder({
        where : {
            id : jobTaka.gray_order_id
        }
    })

    let grayOrder_obj = {
        pending_taka :  Number(grayOrder.pending_taka) + Number(jobTaka.total_taka),
        pending_meter : Number(grayOrder.pending_meter) +  Number(jobTaka.total_meter),
        delivered_taka : grayOrder.delivered_taka - jobTaka.total_taka,
        delivered_meter : grayOrder.delivered_meter - jobTaka.total_meter,
        status : (Number(grayOrder.pending_meter) +  Number(purchaseTaka.total_meter))  >  0 ? "pending": "complete"
    }

    if(grayOrder_obj.pending_meter < 0){
        grayOrder_obj.status = "complete"
    }
    
    await orderMasterService.updateGrayOrder(
        grayOrder_obj, {
            where : {
                id : jobTaka.gray_order_id,
                company_id
            }
        }
    )


    
    await jobService.deleteJobTakaDetails({
        where : {
            taka_challan_id : id
        }
    })

    await jobService.deleteJobTaka({
        where : {
            id
        }
    })

    res.locals.message = "Job taka deleted successfully"
    return res.status(200).json(new ApiResponse(200, null, "Job taka deleted successfully"))
})

const createJobBill = catchAsync(async (req, res) => {
   const user_id = req.user.id
   const company_id = req.query.company_id
   const {bill_id} = req.query
   const permission = await permissionController.checkPermissionGranted({
       sub_module: "job_taka_bill",
       opration: "create",
       user_id,
       company_id
   })
   if(!permission){
       throw new ApiError(403, "You don't have permission to create job bill")  
   }

   const yarnBillsSchema = Joi.object({
    gray_order_id: Joi.number().integer().required(),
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

  const existInvoiceNumber = await models.job_taka_bills.findOne({
    where : {
      invoice_no : value.invoice_no,
      company_id
    }
  })

  if(existInvoiceNumber && !bill_id){
    throw new ApiError(400, "Invoice number already exist")
  }

  const existBillForChallan = await models.job_taka_bills.findOne({
    where : {
      taka_challan_id : value.taka_challan_id,
      company_id
    }
  })

  if(existBillForChallan && !bill_id){
    throw new ApiError(400, "Bill already exist for this challan")
  }


//   const is_calculation_correct = await jobService.validatejobBillCalucation(value)

  let challanCondition = { taka_challan_id: value.taka_challan_id, company_id }

   if(bill_id){
    challanCondition = {id : bill_id, company_id }
   }

   const challan = await jobService.findOneJobTakaBill({
    where: challanCondition
   })

   const t = await await models.sequelize.transaction();

   let yarnJobTakaBill;
  if(!challan){
    yarnJobTakaBill = await jobService.createJobTakaBill({
    ...value, created_by : user_id, company_id
  },t)

  if(value.taka_challan_id && yarnJobTakaBill){
    const yarnChallan = await jobService.updateJobTaka({bill_status : "received"},{
      where : {
         id : value.taka_challan_id
      }
    },t)
   }
  }else{
    yarnJobTakaBill = await jobService.updateJobTakaBill({
      ...value, created_by : user_id, company_id
    }, {where : challanCondition},t)
  }

  if(!yarnJobTakaBill){
    throw new ApiError(400, "Job taka bill not created")
  }

  await t.commit();
  let message = bill_id ? "Job taka bill updated successfully" : "Job taka bill created successfully"
  res.locals.message = message
  res.status(200).json(new ApiResponse(200, {yarnJobTakaBill}, message))

})

const createJobManualBill = catchAsync(async (req, res) => {

    const user_id = req.user.id;
    const company_id = req.query.company_id;

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "job_taka_bill",
        opration: "create", 
        user_id,
        company_id
    });

    if (!permission) {
        throw new ApiError(403, "You don't have permission to create job bill");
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
        delivery_address: Joi.string().allow(null)
    });

    const { error, value } = yarnBillsSchema.validate(req.body);

    if (error) {
        throw new ApiError(400, error);
    }

    // Check challan number alerady exists or not 
    const isChallanExists = await models.job_taka_challan.findOne({
        where:{
            company_id: company_id, 
            challan_no: value.invoice_no
        }
    }); 

    if (isChallanExists){
        throw new ApiError(401, "Job challan already exists with this challan number") ; 
    }

    // Check bill number already exists or not 

    const isBillExists = await models.job_taka_bills.findOne({
        where:{
            company_id: company_id, 
            invoice_no: value.invoice_no
        }
    })

    if (isBillExists){
        throw new ApiError(401, "Job bill already exists with this invoice number") ; 
    }

    const t = await models.sequelize.transaction();

    // Create purchase challan 
    const purchaseChallan = await jobService.createJobTaka({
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
        bill_status: "received"
    }, t)

    // Create purchasse bill related functionality
    const purchaseBill = await jobService.createJobTakaBill ({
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
    
    const message = "Job bill created successfully"

    res.locals.message = message;
    res.status(200).json(new ApiResponse(200, { purchaseBill }, message));
})

const jobBillLastInvoiceNumber = catchAsync(async (req, res) => {
    const {company_id} = req.query ; 
    
    const lastChallanNo = await models.job_taka_challan.findOne({
        where: {
            company_id: company_id
        }, 
        order : [["id", "DESC"]],
        attributes : ["challan_no"]
    })

    const lastBillNo = await models.job_taka_bills.findOne({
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
        },"Job bill last bill number fetch successfully"));
})

const getJobBillList = catchAsync(async (req, res) => {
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
        billCondition.createdAt = createDateRange(from, to)
    }
    
    let jobTakaCondition = {}

    if(order_no){
        const gray_order = await models.gray_orders.findOne({
            order_no : order_no,
            order_type : "job",
            company_id
        })

        jobTakaCondition.gray_order_id = gray_order.id
    }

    if(bill_no){
        console.log(bill_no)
        billCondition.invoice_no = bill_no
    }

    if(quality_id){
        jobTakaCondition.quality_id = quality_id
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

        jobTakaCondition.supplier_id = {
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
                model : models.job_taka_challan,
                required : true,
                include : [
                    {
                        model : models.job_challan_detail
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


   const list = await jobService.findAllJobTakaBill(pagination({...query, order : [[sortOn, sortOrder]]}, {page, pageSize}))
   const count = await jobService.countJobTakaBill(query)


   res.status(200).json(new ApiResponse(200, {list, count}, "Job bill list"))
})

const getJobBillById = catchAsync(async (req, res) => {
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
                model : models.job_taka_challan,
                include : [
                    {
                        model : models.job_challan_detail
                    },
                    {
                        model : models.supplier,
                        include : {
                            model : models.users
                        }
                    }
                ]
            },
            {
                model : models.gray_orders
            }
        ]
    }

    const jobBill = await jobService.findOneJobTakaBill(query)

    const quantity = jobBill.job_taka_challan?.total_meter
    const rate = jobBill?.rate

    res.status(200).json(new ApiResponse(200, {jobBill, quantity, rate :rate }, "Job bill details"))
})

const createJobBeamSent = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    
    const permission = await permissionController.checkPermissionGranted({
        sub_module: "job-beam-sent",
        opration: "create",
        user_id,
        company_id
    })

    if(!permission){
        throw new ApiError(403, "You don't have permission to create job bill")  
    }

      const jobBeamSentSchema = Joi.object({
        supplier_id: Joi.number().integer().required(),
        vehicle_id: Joi.number().integer().required(),
        challan_no: Joi.string().required(),
        createdAt: Joi.date().required(),
        machine_name: Joi.string().required(),
        quality_group: Joi.string().required(),
        beam_type: Joi.string().required().valid('pasarela(primary)', 'non pasarela (primary)', 'non pasarela (secondary)'),
        quality_id: Joi.number().integer().required(),
        delivery_charge: Joi.number().precision(2).required(),
        power_cost_per_meter: Joi.number().precision(2).required(),
        total_meter: Joi.number().precision(2).required(),
        total_weight: Joi.number().precision(2).required(),
        inhouse_warp_ids : Joi.array().items(Joi.number().integer().positive().required()),
        beam_load_ids: Joi.array().items(Joi.object({
                    id : Joi.number().integer().positive().required(),
                    weight : Joi.number().required()
                }))
      }).unknown(true);

      const { error, value } = jobBeamSentSchema.validate(req.body);

      if(error){
        throw new ApiError(401, error)
      }


      const existChllanNo = await models.job_beam_sent.findOne({
        where : {
            challan_no : value.challan_no,
            company_id
        }
      })

      if(existChllanNo){
        throw new ApiError(401, "Challan no already exist")
      }

      if(value.quality_id){
        const quality = await models.inhouse_quality.findOne({
            where : {
                id : value.quality_id
            }
        })

        if(!quality){
            throw new ApiError(404, "Quality not found")
        }
      }

      if(value.supplier_id){
        const supplier = await models.supplier.findOne({
            where : {
                user_id : value.supplier_id
            }
        })

        if(!supplier){
            throw new ApiError(404, "Supplier not found")
        }
      }

      if(value.vehicle_id){
        const vehicle = await models.vehicles.findOne({
            where : {
                user_id : value.vehicle_id
            }
        })

        if(!vehicle){
            throw new ApiError(404, "Vehicle not found")
        }
      }

      const jobBeamSent = await models.job_beam_sent.create({
        ...value,
        company_id,
        created_by : user_id
      })


      const jobBeamSentDetail = await models.job_beam_sent_warp_deniers.bulkCreate(value.inhouse_warp_ids.map(inhouse_warp_id => ({inhouse_warp_id, job_beam_sent_id : jobBeamSent.id})))
      const jobBeamSentWarpDeniers = await models.job_beam_sent_detail.bulkCreate(value.beam_load_ids.map(value => ({beam_load_id : value.id, weight : value.weight, job_beam_sent_id : jobBeamSent.id})))

      await models.loaded_beams.update({ status : "sent",job_beam_sent_id : jobBeamSent.id }, { where : { id : value.beam_load_ids.map(d => d.id) }})
       
      res.locals.message = "Job beam sent created successfully"
      res.status(200).json(new ApiResponse(200, {jobBeamSent, jobBeamSentDetail, jobBeamSentWarpDeniers}, "Job beam sent created successfully"))

})

const updateJobBeamSent = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    const job_beam_sent_id = req.params.id
    const permission = await permissionController.checkPermissionGranted({
        sub_module: "job-beam-sent",
        opration: "update",
        user_id,
        company_id
    })
    if(!permission){
        throw new ApiError(403, "You don't have permission to update job bill")
    }
    const jobBeamSentDetailSchema = Joi.array().items(
        Joi.object({
          beam_load_id: Joi.number().integer().required(),
          job_beam_sent_id: Joi.number().integer().required(),
        })
      );

      const jobBeamSentWarpDeniersSchema = Joi.array().items(
        Joi.object({
          inhouse_warp_id: Joi.number().integer().required(),
          job_beam_sent_id: Joi.number().integer().required(),
        })
      );

      const jobBeamSentSchema = Joi.object({
        vehicle_id: Joi.number().integer().optional(),
        inhouse_warp_ids : Joi.array().items(Joi.number().integer().positive().required()),
        total_meter: Joi.number().precision(2).optional(),
        total_weight: Joi.number().precision(2).optional(),
        beam_load_ids: Joi.array().items(Joi.object({
                    id : Joi.number().integer().positive().required(),
                    weight : Joi.number().required()
        })),
      }).unknown(true);

      const { error, value } = jobBeamSentSchema.validate(req.body);

      if(error){
        throw new ApiError(401, error)
      }

      const beamSentDetail = await models.job_beam_sent.findOne({
          where : {
              id : job_beam_sent_id
          },
          include : [
              {
                  model : models.job_beam_sent_detail
              }
          ]
      })

      if(!beamSentDetail){
          throw new ApiError(404, "Job beam sent not found")
      }

      let status = beamSentDetail.beam_type === "pasarela(primary)" ? "pasarela" : "non-pasarela"

      if(value.vehicle_id){
        const vehicle = await models.vehicles.findOne({
            where : {
                user_id : value.vehicle_id
            }
        })

        if(!vehicle){
            throw new ApiError(404, "Vehicle not found")
        }
      }

      if(value.beam_load_ids){
        await models.loaded_beams.update({ status }, { where : { id : beamSentDetail.job_beam_sent_details.map(d => d.beam_load_id) }})
        await models.job_beam_sent_detail.destroy({
            where : {
                job_beam_sent_id
            }
        })
        const jobBeamSentDetail = await models.job_beam_sent_detail.bulkCreate(value.beam_load_ids.map(value => ({beam_load_id : value.id, weight : value.weight, job_beam_sent_id : job_beam_sent_id})))
        await models.loaded_beams.update({ status : "sent" }, { where : { id : value.beam_load_ids.map(d => d.id) }})
      }

      if(value.inhouse_warp_ids){
        
        await models.job_beam_sent_warp_deniers.destroy({
            where : {
                job_beam_sent_id
            }
        })
        const jobBeamSentWarpDeniers = await models.job_beam_sent_warp_deniers.bulkCreate(value.inhouse_warp_ids.map(inhouse_warp_id => ({inhouse_warp_id, job_beam_sent_id : job_beam_sent_id})))
      }

    const jobBeamSent = await models.job_beam_sent.update(req.body, { where: { id: job_beam_sent_id } })
    res.locals.message = "Job beam sent updated successfully"
    res.status(200).json(new ApiResponse(200, {jobBeamSent}, "Job beam sent updated successfully"))
})

const deleteJobBeamSent = catchAsync(async (req, res) => {
   const user_id = req.user.id
   const company_id = req.query.company_id
   const job_beam_sent_id = req.params.id
   
   const permission = await permissionController.checkPermissionGranted({
       sub_module: "job-beam-sent",
       opration: "delete",
       user_id,
       company_id
   })
   if(!permission){
       throw new ApiError(403, "You don't have permission to delete job bill")
   }


   const beamSentDetail = await models.job_beam_sent.findOne({
    where : {
        id : job_beam_sent_id
    },
    include : [
        {
            model : models.job_beam_sent_detail
        }
    ]
})

if(!beamSentDetail){
    throw new ApiError(404, "Job beam sent not found")
}
    let status = beamSentDetail.beam_type === "pasarela(primary)" ? "pasarela" : "non-pasarela"
    await models.loaded_beams.update({ status }, { where : { id : beamSentDetail.job_beam_sent_details.map(d => d.beam_load_id) }})
    await models.job_beam_sent_detail.destroy({
            where : {
                job_beam_sent_id
            }
    })

    await models.job_beam_sent_warp_deniers.destroy({
        where : {
            job_beam_sent_id
        }
    })

   const jobBeamSent = await models.job_beam_sent.destroy({ where: { id: job_beam_sent_id } })
   res.locals.message = "Job beam sent deleted successfully"
   res.status(200).json(new ApiResponse(200, {jobBeamSent}, "Job beam sent deleted successfully"))
})

const getJobBeamSentById = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    const job_beam_sent_id = req.params.id

    let condition = {
        id : job_beam_sent_id,
        company_id
    }   

    const jobBeamSent = await models.job_beam_sent.findOne({
      where: condition,
      include: [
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
        },
        { model: models.users, as: "vehicle" },
      ]
    });
    if(!jobBeamSent){
        throw new ApiError(404, "Job beam sent not found")
    }
    res.status(200).json(new ApiResponse(200, jobBeamSent, "success"))
})

const getLastJobBeamSentChallanNo = catchAsync(async (req, res) => {
    const company_id = req.query.company_id

    const jobBeamSent = await models.job_beam_sent.findOne({
        where : {
            company_id
        },
        order : [["id", "DESC"]]
    })
    if(!jobBeamSent){
        res.status(200).json(new ApiResponse(200, { last_challan_no : null}, "success"))
    }
    res.status(200).json(new ApiResponse(200, { last_challan_no : jobBeamSent.challan_no}, "success"))
})

const getJobBeamSentList = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id
    
    let {page=0, pageSize=10, sortOn, sortOrder, quality_id, supplier_name , beam_type, machine_name } = req.query

    let condition = req.condition
    const supplierCondition = {}

    if(quality_id){
        condition.quality_id = quality_id
    }

    if(supplier_name){
        supplierCondition.supplier_name = supplier_name
    }

    if(beam_type){
        condition.beam_type = beam_type
    }

    if(machine_name){
        condition.machine_name = machine_name
    }

    let query = {
      where: condition,
      include: [
        {
            model : models.inhouse_quality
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
          where: supplierCondition,
          include: [{ model: models.users }],
          required: supplier_name ? true : false,
        },
        {  
            attributes : [ "id" ],
            model: models.users, as: "vehicle", include : [{
            model : models.vehicles
        }]  
    },
      ],
      distinct: true,
    };
    sortOn = sortOn ? sortOn : "id"
    sortOrder = sortOrder ? sortOrder : "DESC"
    let order = [ [sortOn, sortOrder] ]

const list = await models.job_beam_sent.findAll({...query, order})
    const count = await models.job_beam_sent.count(query)

    let startIndex = page * pageSize
    let endIndex = startIndex + pageSize
    let rows = list.slice(startIndex, endIndex)

    let {total_meter , total_weight} = list.reduce((acc, item) => {
        acc.total_meter += Number(item.total_meter)
        acc.total_weight += Number(item.total_weight)
        return acc
    }, {total_meter : 0 , total_weight : 0});

    return res.status(200).json(new ApiResponse(200, { rows , count, total_meter , total_weight }, "success"))
})

const getReworkChallanOptions = catchAsync(async (req, res) => {
    const reworkChallanOptions = await models.rework_challan_option_list.findAll()
    res.status(200).json(new ApiResponse(200, reworkChallanOptions, "success"))
})

const createReworkChallanOptions = catchAsync(async (req, res) => {
    const optionName = req.body.option

    if(!optionName){
        throw new ApiError(400, "'option' is required")
    }

    let option = await models.rework_challan_option_list.findOne({ where : { option : optionName , company_id : req.query.company_id } })

    if(!option){
        option = await models.rework_challan_option_list.create({...req.body, company_id : req.query.company_id})
    }

    res.status(200).json(new ApiResponse(200, option, "success"))
})

const createReworkChallan = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const user_id = req.user.id

    const permission = await permissionController.checkPermissionGranted({
        user_id,
        company_id,
        opration : "create",
        sub_module : "rework-challan"
    })

    if(!permission){
        throw new ApiError(400, "Permission Denied")
    }
    const reworkChallanDetailsSchema = Joi.object({
        index: Joi.number().integer().optional(),
        taka_no: Joi.number().optional(),
        meter: Joi.number().optional(),
        received_meter: Joi.number().optional().allow(null),
        received_weight: Joi.number().optional().allow(null),
        short: Joi.number().optional().allow(null),
      });
      
      const reworkChallanSchema = Joi.object({
        createdAt: Joi.date().optional(),
        machine_name: Joi.string().optional(),
        quality_id: Joi.number().integer().optional(),
        option: Joi.string().optional(),
        challan_no: Joi.string().optional(),
        supplier_id: Joi.number().integer().optional(),
        vehicle_id: Joi.number().integer().optional(),
        total_taka: Joi.number().optional(),
        total_meter: Joi.number().optional(),
        taka_receive_meter: Joi.number().optional(),
        details: Joi.array().items(reworkChallanDetailsSchema).required(), // Array of rework challan details
      });

      const { error, value } = reworkChallanSchema.validate(req.body)

      if (error) {
          throw new ApiError(400, error)
      }

      const existChllan = await models.job_rework_challan.findOne({ where : { challan_no : value.challan_no, company_id } })

      if(existChllan){
          throw new ApiError(400, "Challan no already exist")
      }

      if(value.supplier_id){
          const supplier = await models.supplier.findOne({ where : { user_id : value.supplier_id, } })
          if(!supplier){
              throw new ApiError(404, "supplier not found")
          }
      } 
      
      if(value.vehicle_id){
          const vehicle = await models.users.findOne({ where : { id : value.vehicle_id, company_id } })
          if(!vehicle){
              throw new ApiError(404, "vehicle not found")
          }
      }

      if(value.quality_id){
          const quality = await models.inhouse_quality.findOne({ where : { id : value.quality_id, company_id } })
          if(!quality){
              throw new ApiError(404, "quality not found")
          }
      }

      const alreadyUsedTakaNumbers = await models.inhouse_production.findAll({
        where: {
          taka_no: value.details.map((detail) => detail.taka_no),
          company_id,
          is_stock : false
        },
      });
      
      if(alreadyUsedTakaNumbers.length){
          throw new ApiError(400, "Taka no already used in any of rework challan")
      }

      const reworkChallan = await models.job_rework_challan.create({...value, created_by : user_id, company_id})

      const reworkChallanDetails = value.details.map((detail) => {
          return {
              ...detail,
              job_rework_challan_id : reworkChallan.id
          }
      })

      const reworkChallanDetail = await models.job_rework_challan_details.bulkCreate(reworkChallanDetails)

      const takaNoList = value.details.map((detail) => {
        return detail.taka_no
    })

    await models.inhouse_production.update({ status : INHOUSE_PRODUCTION_STATUS.REWORK,is_stock: false }, { where : { taka_no : { [Op.in] : takaNoList } , company_id } })
   
      res.locals.message = "Rework challan created successfully"
      res.status(200).json(new ApiResponse(200, {...reworkChallan.dataValues, detail : reworkChallanDetail }, "Rework challan created successfully"))
})


/**
 * todo 
 * ! update api for rework 
 * ! delete api for rework 
 * ! delete api for recevied rework taka no
*/

const updateReworkChallan = catchAsync(async (req, res) => {
    const user_id = req.user.id
    const company_id = req.query.company_id


    const permission = await permissionController.checkPermissionGranted({
        user_id,
        company_id,
        opration : "update",
        sub_module : "rework-challan"
    })

    const reworkChallanDetailsSchema = Joi.object({
        index: Joi.number().integer().optional(),
        taka_no: Joi.number().optional(),
        meter: Joi.number().optional(),
        received_meter: Joi.number().optional(),
        received_weight: Joi.number().optional(),
        short: Joi.number().optional(),
      });
      
      const reworkChallanSchema = Joi.object({
        vehicle_id: Joi.number().integer().optional(),
        total_taka: Joi.number().optional(),
        total_meter: Joi.number().optional(),
        taka_receive_meter: Joi.number().optional(),
        details: Joi.array().items(reworkChallanDetailsSchema).required(), // Array of rework challan details
        deleted_rework_taka_ids : Joi.array().items(Joi.number().integer()).optional(),
      });


      const { error, value } = reworkChallanSchema.validate(req.body)

      if (error) {
          throw new ApiError(400, error)
      }

      const reworkChallan = await models.job_rework_challan.findOne({ where : { id : req.params.id, company_id }, include : [models.job_rework_challan_details] })

      if(value.vehicle_id){
          const vehicle = await models.users.findOne({ where : { id : value.vehicle_id, company_id } })
          if(!vehicle){
              throw new ApiError(404, "vehicle not found")
          }

          await models.job_rework_challan.update({ vehicle_id : value.vehicle_id }, { where : { id : reworkChallan.id } })
      }

      if(value.deleted_rework_taka_ids.length){
        for(let taka_id of value.deleted_rework_taka_ids){
            const takaDetail = await models.job_rework_challan_details.findOne({ where : { id : taka_id, job_rework_challan_id : reworkChallan.id } })
    
            let inhouseObject = {
                status : INHOUSE_PRODUCTION_STATUS.IN_STOCK,
                is_stock : true,
                is_rework_received : false
            }

            if(takaDetail.is_rework_received){
                inhouseObject.meter = takaDetail.meter
            }
            await models.inhouse_production.update(inhouseObject, { where : { taka_no : takaDetail.taka_no, company_id } })
            await models.job_rework_challan_details.destroy({ where : { id : taka_id } })
        }
      }


      if(value.details){
       for(let detail of value.details){
            await models.job_rework_challan_details.create({ ...detail, job_rework_challan_id : reworkChallan.id })
            await models.inhouse_production.update({ status : INHOUSE_PRODUCTION_STATUS.REWORK, is_stock: false, is_rework_received : false }, {
                    where : {
                        taka_no : detail.taka_no,
                        company_id
                    }
        })
       }
      }
    res.locals.message = "Rework challan updated successfully"
    res.status(200).json(new ApiResponse(200, reworkChallan, "Rework challan updated successfully"))
})

const getReworkChallanList = catchAsync(async (req, res) => {
    let {
        page, pageSize, sortOn, sortOrder, machine_name , quality_id, from, to, challan_no, bill_status, supplier_name, bill_id, is_paid
    } = req.query

    const company_id = req.query.company_id
    const user_id = req.user.id

    sortOn = sortOn || "id"
    sortOrder = sortOrder || "DESC"
    
    const where = {
        company_id
    }

    let supplierCondition = {}
    let bill_condition = {}

    if(bill_id){
        bill_condition.id = bill_id
    }

    if(is_paid){
        bill_condition.is_paid = is_paid
    }

    if(bill_status){
        where.bill_status = bill_status
    }

    if(machine_name){
        where.machine_name = machine_name   
    }

    if(quality_id){
        where.quality_id = quality_id
    }

    if(from && to){
        where.createdAt = createDateRange(from, to)
    }

    if(challan_no){
        where.challan_no = challan_no
    }

    if(supplier_name){
        supplierCondition.supplier_name = supplier_name
    }

    const query = {
        where,
        include : [
            {
                model : models.supplier,
                where : supplierCondition,
                required : Object.keys(supplierCondition).length ? true : false,
                include : [
                    {
                        model : models.users
                    }
                ]
            },
            {
                model : models.job_rework_challan_details
            },{
                model : models.users,
                as : "vehicle",
                include : [
                    {
                        model : models.vehicles
                    }
                ]
            },{
                model : models.users,
            },{
                model : models.inhouse_quality
            },{
                model : models.job_rework_bill,
                where : bill_condition,
                required : Object.keys(bill_condition).length ? true : false
            }
        ],
        order : [[sortOn, sortOrder]],
        distinct : true
    }

   const list = await models.job_rework_challan.findAll(query)
   const count = await models.job_rework_challan.count(query) 
   
   let startIndex = page * pageSize
   let endIndex = startIndex + pageSize
   let rows = list.slice(startIndex, endIndex)
   

   const {total_taka, total_meter, total_amounts, total_net_amounts} = list.reduce((acc, curr) => {
       acc.total_taka += Number(curr.total_taka)
       acc.total_meter += Number(curr.total_meter)
       acc.total_amounts += Number(curr?.job_rework_bill?.amount)
       acc.total_net_amounts += Number(curr?.job_rework_bill?.net_amount)
       return acc
   }, {total_taka : 0, total_meter : 0, total_amounts : 0, total_net_amounts : 0 })
   
   const result = await Promise.all(
    rows.map(async (row) => {
      // Fetch inhouse production for each job_rework_challan_detail
      const updatedDetails = await Promise.all(
        row.job_rework_challan_details.map(async (detail) => {
          const inhouseProduction = await models.inhouse_production.findOne({
            where: { taka_no: detail.taka_no, company_id },
          });
          // Return updated detail with inhouse_production
          return { ...detail.dataValues, inhouse_production: inhouseProduction };
        })
      );

      // Attach updated details to the row
      return { ...row.dataValues, job_rework_challan_details: updatedDetails };
    })
  );

    res.status(200).json(new ApiResponse(200, {rows : result, count, total_taka, total_meter, total_amounts, total_net_amounts}, "success"))
})

const getReworkChallanById = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const id = req.params.id

    const taka_no = req.query.taka_no

    let condition = {
        company_id
    }

    let takaCondition = {}

    if(!taka_no){
        condition.id = id
    }else{
        takaCondition.taka_no = taka_no
        condition.quality_id= req.query.quality_id
        takaCondition.is_rework_received = false
    }

    const reworkChallan = await models.job_rework_challan.findOne({where : condition,
        include : [
            {
                model : models.users,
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
                model : models.job_rework_challan_details,
                where : takaCondition,
                required : Object.keys(takaCondition).length ? true : false
            },{
                model : models.users,
                as : "vehicle",
                include : [
                    {
                        model : models.vehicles
                    }
                ]
            },{
                model : models.users,
            },{
                model : models.inhouse_quality
            },
            {
                model : models.job_rework_bill,
                required : false 
            }
        ]});
    res.status(200).json(new ApiResponse(200, reworkChallan, "success"))
})

const deleteReworkChallan = catchAsync(async (req, res) => {
     const company_id = req.query.company_id
     const id = req.params.id

     const reworkChallan = await models.job_rework_challan.findOne({ where : { id, company_id }, include : [ { model : models.job_rework_challan_details } ] })

     if(!reworkChallan){
        throw new ApiError("cannot delete rework challan")
     }


     for(const detail of reworkChallan.job_rework_challan_details){
        await models.inhouse_production.update({ status : INHOUSE_PRODUCTION_STATUS.IN_STOCK, is_stock : true, is_rework_received: false}, { where : { taka_no : detail.taka_no, company_id } })
      }

     await models.job_rework_challan_details.destroy({ where : { job_rework_challan_id : reworkChallan.id } })
     await models.job_rework_challan.destroy({ where : { id : req.params.id } })
     res.locals.message = "Rework challan deleted successfully"
    res.status(200).json(new ApiResponse(200,undefined, "Job rework challan deleted successfully"))
})

const getLastReworkChallanNo = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const lastReworkChallan = await models.job_rework_challan.findOne({ where : { company_id }, order : [ [ "id", "DESC" ] ] })
    res.status(200).json(new ApiResponse(200, lastReworkChallan, "success"))
})

const createReworkBillChallan = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const user_id = req.user.id
    const bill_id = req.query.bill_id

    const permission = await permissionController.checkPermissionGranted({
     sub_module: "rework-bill-challan",
     opration: "create",
     user_id,
     company_id
    })

    if(!permission){
     throw new ApiError(400,"Permission denied")
    }
    
    const receivedReworkBillSchema = Joi.object({
        invoice_no: Joi.string().optional(),
        supplier_invoice_no: Joi.string().optional(),
        job_rework_challan_id: Joi.number().integer().optional(),
        bill_date: Joi.date().optional(),
        rate: Joi.number().precision(2).optional(),
        claim: Joi.number().precision(2).optional(),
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
        due_date: Joi.date().optional(),
        net_amount: Joi.number().precision(2).optional(),
        createdAt: Joi.date().optional(),
    });
    const { value,error } = receivedReworkBillSchema.validate(req.body, { abortEarly: false })
    if(error){
        throw new ApiError(400, error.message)
    }

    // const is_data_correct = await orderMasterService.checkReceivedReworkBillData(value)
    const existInvoiceChallan = await models.job_rework_bill.findOne({ where : { invoice_no : value.invoice_no, company_id } })
    
    if(existInvoiceChallan && !bill_id){
        throw new ApiError(400,"Invoice no already exist")
    }

    const existBillForChallan = await models.job_rework_bill.findOne({ where : { job_rework_challan_id : value.job_rework_challan_id } })

    if(existBillForChallan && !bill_id){
        throw new ApiError(400,"Bill already exist for this challan")
    }

    if(value.job_rework_challan_id){
        const job_rework_challan = await models.job_rework_challan.findOne({ where : { id : value.job_rework_challan_id, company_id } })
        if(!job_rework_challan){
            throw new ApiError(400,"Job rework challan not found")
        }
    }
     let reworkBill;
    if(await models.job_rework_bill.findOne({ where : { job_rework_challan_id : value.job_rework_challan_id, company_id } })){
         reworkBill = await models.job_rework_bill.update({...value, created_by : user_id, company_id}, { where : { job_rework_challan_id : value.job_rework_challan_id } })
    }else{
         reworkBill = await models.job_rework_bill.create({...value, created_by : user_id, company_id})
    }

    await models.job_rework_challan.update({ bill_status : "confirmed" }, { where : { id : value.job_rework_challan_id } })
    res.locals.message = 'Rework bill challan created successfully'
    res.status(200).json(new ApiResponse(200, { reworkBill }, "Rework bill challan created successfully"))
})    

const createReworkTakaChallan = catchAsync(async (req, res) => {
   const company_id = req.query.company_id
   const user_id = req.user.id

   const permission = await permissionController.checkPermissionGranted({
    sub_module: "rework-taka-challan",
    opration: "create",
    user_id,
    company_id
   })

   if(!permission){
    throw new ApiError(400,"Permission denied")
   }
   
   const receivedReworkTakaSchema = Joi.object({
    machine_name: Joi.string().optional(),
    quality_id: Joi.number().integer().optional(),
    taka_no: Joi.number().optional(),
    meter: Joi.number().precision(2).optional(),
    received_meter: Joi.number().precision(2).optional(),
    short: Joi.number().precision(2).optional(),
    received_weight: Joi.number().precision(2).optional(),
    average: Joi.number().precision(2).optional(),
    tp: Joi.number().precision(2).optional(),
    pis: Joi.number().precision(2).optional(),
    createdAt: Joi.date().optional()
});


const receivedReworkTakaArraySchema = Joi.array().items(receivedReworkTakaSchema);

 const { error } = receivedReworkTakaArraySchema.validate(req.body);

 if (error) {
   throw new ApiError(400, error.message);
 }

 const checkIfAnyTakaIsAlreadyReceviced = await models.received_rework_taka.findAll({
  where : {
    taka_no : {
      [Op.in] : req.body.map(taka => taka.taka_no)
    }
  },
  received_meter : {
    [Op.gt] : 0
  }
 })

 if(checkIfAnyTakaIsAlreadyReceviced.length > 0){
  throw new ApiError(400,"Taka already received")
 }
  
  const t = await models.sequelize.transaction();
   for(let value of req.body){
    if(value.quality_id){
        const inhouseQuality = await models.inhouse_quality.findOne({ where : { id : value.quality_id, company_id } })
        if(!inhouseQuality){
            throw new ApiError(400,"Quality not found")
        }
      }
    
      let taka_receive_meter = 0 
      let rework_challan_id = null
      if(value.taka_no){
        const reworkChallan = await models.job_rework_challan.findOne({where : {
            company_id
        },
            include : [
                {
                    model : models.job_rework_challan_details,
                    where : {
                        taka_no : value.taka_no,
                        is_rework_received : false
                    },
                    required : true
                }
            ]});

            if(!reworkChallan){
                throw new ApiError(400,"Rework challainhouse_productionn not found")
            }
            value.supplier_id = reworkChallan.supplier_id
            taka_receive_meter = reworkChallan.taka_receive_meter 
            rework_challan_id = reworkChallan.id
      }
      let inhouseTakaDetail = await models.inhouse_production.findOne({ where : { taka_no : value.taka_no , status : INHOUSE_PRODUCTION_STATUS.REWORK, company_id } })
      
      const reworkTakaChallan = await models.received_rework_taka.create({...value,rework_challan_id, company_id , created_by : user_id, last_production_weight : inhouseTakaDetail ? inhouseTakaDetail.weight : inhouseTakaDetail.old_weight  }, { transaction : t });
    
      await models.job_rework_challan_details.update({ ...value, is_rework_received : true, receive_rework_taka_id : reworkTakaChallan.id }, { where : { taka_no : value.taka_no } }, { transaction : t })
    

      // handle inhouse production case 
      
      //   if pis === meter || tp === meter => delete inhouse tako 
      if(+value.meter === +value.pis || +value.meter === +value.tp ){
        await models.inhouse_production.update({ status : INHOUSE_PRODUCTION_STATUS.RECEIVED, is_stock : false }, { where : {
            id : inhouseTakaDetail.id
        } }, { transaction : t })
      }else{
        // current meter = received meter - pis
        let current_meter = Number(value.received_meter) - Number(value.pis)
        let weight = (Number(current_meter) * Number(value.received_weight))/ 100  

         
        const productionObject = {
            is_rework_received : 1, 
            is_stock : 1,
            meter : current_meter,
            weight,
            is_tp : value.tp > 0 ? true : false,
        }   

       const inhouseTakaDetailupdate = await models.inhouse_production.update(
          { ...productionObject },
          {
            where: {
                id : inhouseTakaDetail.id
            }
          },
          { transaction: t }
        );
      }
      await models.job_rework_challan.update({ taka_receive_meter : taka_receive_meter + value.received_meter }, { where : { id : rework_challan_id } }, { transaction : t })
   }

   await t.commit()
   res.locals.message = "Rework Taka challan created successfully"; 
   res.status(200).json(new ApiResponse(200, {}, "Rework Taka challan created successfully"))
})

const getReworkTakaChallanList = catchAsync(async (req, res) => {
   let {
    page = 0,
    pageSize = 10,
    sortOn = "id",
    sortOrder = "desc",
    company_id,
    quality_id,
    supplier_id,
    is_stock,
    from_date,
    to_date,
    status
   } = req.query;

   const condition = req.condition

   if(quality_id) {
    condition.quality_id = quality_id
   }

   if(supplier_id) {
    condition.supplier_id = supplier_id
   }

   if(is_stock) {
    condition.is_stock = is_stock
   }

   if(from_date && to_date) {
    condition.createdAt = createDateRange(from_date, to_date)
   }

   console.dir(condition)

   const query = {
    where: condition,
    include: [
        { model: models.supplier, required: false, include: { model: models.users } },
        { model : models.inhouse_quality, required: false },
        { model : models.job_rework_challan, required: false }
    ],
   }

   let row = await models.received_rework_taka.findAll({...query, order: [[sortOn, sortOrder]]});

 

   const takaUsageChecks = row.map(async (rowItem) => {
    const takaUsed = await models.sale_challan_details.findOne({
      where: { taka_no: rowItem.taka_no, company_id },
    });
    rowItem.dataValues.is_used_in_taka = !!takaUsed;
    return rowItem;
   });
  
  let updatedRows = await Promise.all(takaUsageChecks);

  
  if (status && status !== 'stock') {
    updatedRows = updatedRows.filter((item) => item.dataValues.is_used_in_taka);
  } else {
    updatedRows = updatedRows.filter((item) => !item.dataValues.is_used_in_taka);
  }

   let acc = updatedRows.reduce((acc, item) => {
    acc.total_meter += Number(item.meter)
    acc.total_received_meter += Number(item.received_meter)
    acc.total_received_weight += Number(item.received_weight)
    return acc
   }, { total_meter : 0 , total_received_meter : 0 , total_received_weight : 0 });

   let count = updatedRows.length


   let rows = updatedRows.slice(page * pageSize, (page + 1) * pageSize)
   

   res.status(200).json(new ApiResponse(200, {rows, count, ...acc}, "Rework Taka challan fetch successfully"))
})

const getReworkTakaChallanById = catchAsync(async (req, res) => {
    const id = req.params.id
    const company_id = req.query.company_id

    const reworkTakaChallan = await models.received_rework_taka.findOne({
      where: { id, company_id },
      include: [
        { model: models.supplier, include: { model: models.users } },
        { model : models.inhouse_quality },
    ],
    });

    res.status(200).json(new ApiResponse(200, reworkTakaChallan, "Rework Taka challan found successfully"))
})

const deleteReworkTakaChallan = catchAsync(async (req, res) => {
    const id = req.params.id
    const company_id = req.query.company_id
    const user_id = req.user.id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "rework-taka-challan",
        opration: "delete",
        user_id,
        company_id
    })

    if(!permission){
        throw new ApiError(403, "You don't have permission to create yarn sale bill")  
    }


    const reworkTakaChallan = await models.received_rework_taka.findOne({ where : { id } })

    if(!reworkTakaChallan){
        throw new ApiError("Rework Taka challan not found")
    }

   
    const total_received_meter = reworkTakaChallan.received_meter

    const weight = reworkTakaChallan.last_production_weight 
    await models.job_rework_challan_details.update({ 
        received_meter : 0,
        received_weight : 0,
        is_rework_received : false,
        short : 0
     }, { where : { taka_no : reworkTakaChallan.taka_no , job_rework_challan_id : reworkTakaChallan.rework_challan_id } })


     await models.inhouse_production.update({ status : INHOUSE_PRODUCTION_STATUS.REWORK , meter : reworkTakaChallan.meter, weight : reworkTakaChallan.last_production_weight, is_rework_received : false, is_stock: false }, 
        { where : { taka_no : reworkTakaChallan.taka_no, company_id } })

     await models.received_rework_taka.destroy({ where : { id } })

     res.locals.message = "Rework Taka challan deleted successfully";
     res.status(200).json(new ApiResponse(200, null, "Rework Taka challan deleted successfully"))
})

const getJobBeamSentReport = catchAsync(async (req, res) => {
    const company_id = req.query.company_id;
    const user_id = req.user.id;

    //  permission : job-beam-sent-report

    const report = await models.sequelize.query(`
        SELECT 
            combined.quality_id, 
            combined.quality_name, 
            combined.quality_weight,
            combined.supplier_id, 
            combined.supplier_name, 
            SUM(combined.received_meter) AS received_meter, 
            SUM(combined.sent_meter) AS sent_meter
        FROM (
            SELECT 
                iq.id AS quality_id, 
                iq.quality_name, 
                iq.quality_weight,
                s.user_id AS supplier_id, 
                s.supplier_name, 
                SUM(jcd.meter) AS received_meter,
                0 AS sent_meter
            FROM job_taka_challan jtc
            JOIN job_challan_detail jcd ON jtc.id = jcd.taka_challan_id
            JOIN inhouse_quality iq ON iq.id = jtc.quality_id
            JOIN supplier s ON s.user_id = jtc.supplier_id
            JOIN users us ON us.id = s.user_id
            WHERE jtc.company_id = ${company_id}
            GROUP BY iq.id, iq.quality_name, iq.quality_weight, s.user_id, s.supplier_name
            
            UNION ALL
            
            SELECT 
                iq.id AS quality_id, 
                iq.quality_name, 
                iq.quality_weight,
                s.user_id AS supplier_id, 
                s.supplier_name, 
                0 AS received_meter,
                SUM(jbrd.meter) AS sent_meter
            FROM job_beam_receive jbr
            JOIN job_beam_receive_details jbrd ON jbrd.job_beam_receive_id = jbr.id
            JOIN inhouse_quality iq ON iq.id = jbr.quality_id
            JOIN supplier s ON s.user_id = jbr.supplier_id
            JOIN users su ON su.id = s.user_id
            WHERE jbr.company_id = ${company_id}
            GROUP BY iq.id, iq.quality_name, iq.quality_weight, s.user_id, s.supplier_name
        ) AS combined
        GROUP BY combined.quality_id, combined.quality_name, combined.quality_weight, combined.supplier_id, combined.supplier_name;
    `, {
        type: models.sequelize.QueryTypes.SELECT
    });

    res.status(200).json(new ApiResponse(200, report, "Beam sent report found successfully"));
});

const createJobProduction = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const user_id = req.user.id

    const permission = await permissionController.checkPermissionGranted({
        sub_module: "job-production",
        opration: "create",
        user_id,
        company_id
    })

    if(!permission){
        throw new ApiError(403, "You don't have permission to create yarn sale bill")  
    }

    const jobProductionSchema = Joi.object({
        supplier_name : Joi.string().required(),
        quality_id : Joi.number().required(),
        total_running_machine : Joi.number().required(),
        production_number: Joi.number().required(),
        createdAt : Joi.date().required()
    })


    const {value,error} = jobProductionSchema.validate(req.body)

    if(error){
        throw new ApiError(401,error)
    }

    const t = await models.sequelize.transaction();

    const jobProduction = await models.job_production_report.create({  
        ...value,
        company_id,
        created_by : user_id
    }, { transaction : t })

    await t.commit();
    res.status(200).json(new ApiResponse(200, jobProduction, "Job production created successfully"))

})

const getJobProductionList = catchAsync(async (req, res) => {
   let {page=0, pageSize=10, supplier_name, fromDate, toDate} = req.query

   const company_id = req.query.company_id


   let condition = {
    company_id
   }

   if(supplier_name){
    condition.supplier_name = supplier_name
   }

   if(fromDate && toDate){
    condition.createdAt = createDateRange(fromDate, toDate)
   }

   const row = await models.job_production_report.findAll({
    where : condition,
    include : [
        {
            model : models.inhouse_quality,
        }
    ]})

    let startIndex = page * pageSize
    let endIndex = startIndex + pageSize
    
    let {total_production, total_machine} = row.reduce((acc, cur) => {
        acc.total_production += cur.production_number
        acc.total_machine += cur.total_running_machine
        return acc
    }, {total_production : 0, total_machine : 0})

    let data = row.slice(startIndex, endIndex)
   res.status(200).json(new ApiResponse(200, {data, total_production, total_machine}, "Job production list found successfully"))
})

module.exports = {
    createJobBeamReceive,
    updateJobBeamReceive,
    getJobBeamReceiveList,
    getJobBeamReceiveById,
    createJobYarnSent,
    updateJobYarnSent,
    getJobYarnSentList,
    getJobYarnSentById,
    deleteJobYarnSent,
    createJobYarnStockReport,
    getJobYarnStockReportList,
    createJobTaka,
    updateJobTaka,
    getJobTakaById,
    getJobTakaList,
    getJobTakaDetailList,
    deleteJobTaka,
    createJobBill,
    getJobBillList,
    getJobBillById,
    createJobBeamSent,
    updateJobBeamSent,
    deleteJobBeamSent,
    getJobBeamSentById,
    getJobBeamSentList,
    getLastJobYarnSentChallanNo,
    getLastJobBeamReceiveNo,
    getReworkChallanOptions,
    createReworkChallanOptions,
    createReworkChallan,
    updateReworkChallan,
    getReworkChallanList,
    getReworkChallanById,
    deleteReworkChallan,
    createReworkTakaChallan,
    getReworkTakaChallanList,
    getReworkTakaChallanById,
    deleteReworkTakaChallan,
    createReworkBillChallan,
    getJobBeamSentReport,
    createJobProduction,
    getJobProductionList,
    getLastReworkChallanNo,
    getLastJobBeamSentChallanNo, 
    createJobManualBill, 
    jobBillLastInvoiceNumber
}