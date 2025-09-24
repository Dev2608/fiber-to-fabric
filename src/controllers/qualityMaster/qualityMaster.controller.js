const { qualityMasterService } = require("../../services");
const ApiError = require("../../utils/apiError");
const catchAsync = require("../../utils/catchAsync");
const models = require("../../models");
const permissionController  = require("../permission.controller");
const Joi = require("joi");
const { ApiResponse } = require("../../utils/apiResponse");
const { Op } = require("sequelize");
const pagination = require("../../utils/pagination");

const createInhouseQuality = catchAsync(async (req, res) => {
     const t = await models.sequelize.transaction();
     const user_id = req.user.id
     const company_id = req.query.company_id
     const isPermission = await permissionController.checkPermissionGranted({
        sub_module : 'inhouse-quality' , opration : 'create' , user_id , company_id
     })

     if(!isPermission){
        throw new ApiError(401, "Permission Denied")
     }

     const {quality_detail, beam_rate , warping_detail , weft_detail } = req.body

     const qualityDetailSchema = Joi.object({
        quality_name: Joi.string().optional(),
        quality_weight: Joi.number().positive().optional(),
        need_quality_name_in_challan: Joi.boolean().optional(),
        quality_group: Joi.string().optional(),
        need_quality_group_in_challan: Joi.boolean().optional(),
        design_no: Joi.string().optional(),
        machine_name: Joi.string().optional(),
        vat_hsn_no: Joi.string().optional(),
        licence_meter: Joi.number().optional(),
        weight: Joi.number().optional(),
        need_weight_in_challan: Joi.boolean().optional(),
        weight_from: Joi.number().optional(),
        weight_to: Joi.number().optional(),
        production_rate: Joi.number().optional(),
        yarn_type: Joi.string().valid("s/z", "s", "z", "zero").optional(),
        show_to_party_broker: Joi.boolean().optional(),
        created_by: Joi.number().integer().optional(),
        company_id: Joi.number().integer().optional(),
        max_taka: Joi.number().optional(),
        need_design_no_in_challan: Joi.boolean().default(false),
        per_day_production: Joi.number().integer().default(0),
        tpm_z: Joi.number().integer().allow(null),
        tpm_s: Joi.number().integer().allow(null),
        production_type: Joi.array().items(
         Joi.string().valid(
           "taka(in house)",
           "purchase/trading",
           "job"
         )
       ).required(),
        require_non_pasarela_beam: Joi.number().optional(),
        require_pasarela_beam: Joi.number().optional(),
     });

     const {  error : qualityDetailError } = qualityDetailSchema.validate(quality_detail);

     if(qualityDetailError){
        throw new ApiError(401, qualityDetailError)
     }
      
     const beamRateSchema = Joi.object({
        pasaria_rate: Joi.number().optional(),
        is_taar_pasaria_rate: Joi.boolean().optional(),
        beam_maker_primary: Joi.number().optional(),
        is_meter_beam_maker_primary: Joi.boolean().optional(),
        beam_maker_secondary: Joi.number().optional(),
        is_meter_beam_maker_secondary: Joi.boolean().optional(),
        beam_pissing_secondary: Joi.number().optional(),
        is_taar_beam_pissing_secondary: Joi.boolean().optional(),
     })

     const {  error : beamRateError } = beamRateSchema.validate(beam_rate);

     if(beamRateError){
        throw new ApiError(401, beamRateError)
     }

     const inhouseWarapingDetailsSchema = Joi.array().items(Joi.object({
        yarn_stock_company_id: Joi.number().integer().positive(),
        tars: Joi.number(),
        tpm: Joi.number(),
        warping_weight: Joi.number(),
        is_primary: Joi.boolean(),
        total_weight: Joi.number(),
      }));

      const {  error : inhouseWarapingDetailsError } = inhouseWarapingDetailsSchema.validate(warping_detail);

      if(inhouseWarapingDetailsError){
        throw new ApiError(401, inhouseWarapingDetailsError)
      }

      const inhouseWeftDetailsSchema = Joi.array().items(Joi.object({
        yarn_stock_company_id: Joi.number().integer().positive(),
        pano: Joi.number(),
        peak: Joi.number(),
        dobby_rpm: Joi.number(),
        production_per_day: Joi.number(),
        read: Joi.number(),
        tpm: Joi.number(),
        weft_weight: Joi.number(),
        total_weight: Joi.number(),
      }))

      const {  error : inhouseWeftDetailsError } = inhouseWeftDetailsSchema.validate(weft_detail);

      if(inhouseWeftDetailsError){
        throw new ApiError(401, inhouseWeftDetailsError)
     }

    //  validation 
     if(warping_detail[0].total_weight !== weft_detail[0].total_weight){
         throw new ApiError(400, "Total weight of warping and weft must be same")
     } 

     if(quality_detail.quality_name && quality_detail.quality_weight){
        const existName = await models.quality_names.findOne({where : {quality_name : quality_detail.quality_name, quality_weight : quality_detail.quality_weight}})

    if(!existName){
        const row = await models.quality_names.create({quality_name : quality_detail.quality_name, quality_weight : quality_detail.quality_weight})
      }
    }

     const qualityDetail = await qualityMasterService.createInhouseQualityDetail({...quality_detail, company_id, created_by : user_id}, t)
     
     const productionType = await qualityMasterService.createInhouseProductionType(quality_detail.production_type.map(type => ({ production_type : type, quality_id : qualityDetail.id})), t)

     const beamRate = await qualityMasterService.createInhouseBeamRate({...beam_rate, quality_id : qualityDetail.id}, t)

     const inhouseWarapingDetails = await qualityMasterService.createInhouseWarapingDetails(warping_detail.map(detail => ({...detail, quality_id : qualityDetail.id})), t)

     const inhouseWeftDetails = await qualityMasterService.createInhouseWeftDetails(weft_detail.map(detail => ({...detail, quality_id : qualityDetail.id})), t)

     await t.commit()
     res.locals.message = "Inhouse quality created successfully"
     return res.status(200).json(new ApiResponse(200, {quality_detail : {...qualityDetail.dataValues, productionType}, beamRate, inhouseWarapingDetails, inhouseWeftDetails}, "Inhouse quality created successfully"))
})

const updateInhouseQuality = catchAsync(async (req, res) => {
    const t = await models.sequelize.transaction();
     const user_id = req.user.id
     const company_id = req.query.company_id
     const isPermission = await permissionController.checkPermissionGranted({
        sub_module : 'inhouse-quality' , opration : 'udpate' , user_id , company_id
     })

     if(!isPermission){
        throw new ApiError(401, "Permission Denied")
     }

     const {quality_detail, beam_rate , warping_detail , weft_detail } = req.body

     if(quality_detail){
        const qualityDetailSchema = Joi.object({
            quality_name: Joi.string().optional(),
            quality_weight: Joi.number().positive().optional(),
            need_quality_name_in_challan: Joi.boolean().optional(),
            quality_group: Joi.string().optional(),
            need_quality_group_in_challan: Joi.boolean().optional(),
            design_no: Joi.string().optional(),
            machine_name: Joi.string().optional(),
            vat_hsn_no: Joi.string().optional(),
            licence_meter: Joi.number().optional(),
            weight: Joi.number().optional(),
            need_weight_in_challan: Joi.boolean().optional(),
            weight_from: Joi.number().optional(),
            weight_to: Joi.number().optional(),
            production_rate: Joi.number().optional(),
            yarn_type: Joi.string().valid("s/z", "s", "z", "zero").optional(),
            show_to_party_broker: Joi.boolean().optional(),
            created_by: Joi.number().integer().optional(),
            company_id: Joi.number().integer().optional(),
            max_taka: Joi.number().optional(),
            need_design_no_in_challan: Joi.boolean().default(false),
            per_day_production: Joi.number().integer().default(0),
            tpm_z: Joi.number().integer(),
            tpm_s: Joi.number().integer(),
            is_active: Joi.boolean().optional(),
            production_type: Joi.array().items(
             Joi.string().valid(
               "taka(in house)",
               "purchase/trading",
               "job"
             )
           ).optional(),
            require_non_pasarela_beam: Joi.number().optional(),
            require_pasarela_beam: Joi.number().optional(),
          });
     
          const {  error : qualityDetailError } = qualityDetailSchema.validate(quality_detail);
     
          if(qualityDetailError){
             throw new ApiError(401, qualityDetailError)
          }
     
          const qualityDetail = await qualityMasterService.updateInhouseQualityDetail({...quality_detail, company_id, created_by : user_id}, {where : {id : req.params.id }}, t)
          
          
          if(quality_detail.production_type){
             await qualityMasterService.deleteInhouseProductionType({where : {quality_id : req.params.id}},t)
             const productionType = await qualityMasterService.createInhouseProductionType(quality_detail.production_type.map(type => ({ production_type : type, quality_id : req.params.id})), t)   
          }
     }
      
     
     if(beam_rate){
        const beamRateSchema = Joi.object({
            pasaria_rate: Joi.number().optional(),
            is_taar_pasaria_rate: Joi.boolean().optional(),
            beam_maker_primary: Joi.number().optional(),
            is_meter_beam_maker_primary: Joi.boolean().optional(),
            beam_maker_secondary: Joi.number().optional(),
            is_meter_beam_maker_secondary: Joi.boolean().optional(),
            beam_pissing_secondary: Joi.number().optional(),
            is_taar_beam_pissing_secondary: Joi.boolean().optional(),
         })
    
         const {  error : beamRateError } = beamRateSchema.validate(beam_rate);
    
         if(beamRateError){
            throw new ApiError(401, beamRateError)
         }
    
         const beamRate = await qualityMasterService.updateInhouseBeamRate({...beam_rate}, {where : {quality_id : +req.params.id }}, t)
     }
      

     if(warping_detail?.length){
        const inhouseWarapingDetailsSchema = Joi.array().items(Joi.object({
            yarn_stock_company_id: Joi.number().integer().positive(),
            tars: Joi.number(),
            tpm: Joi.number(),
            warping_weight: Joi.number(),
            is_primary: Joi.boolean(),
            total_weight: Joi.number(),
          }));
    
          const {  error : inhouseWarapingDetailsError } = inhouseWarapingDetailsSchema.validate(warping_detail);
    
          if(inhouseWarapingDetailsError){
            throw new ApiError(401, inhouseWarapingDetailsError)
          }

          await qualityMasterService.deleteInhouseWarapingDetails({where : {quality_id : req.params.id}},t)
        const inhouseWarapingDetails = await qualityMasterService.createInhouseWarapingDetails(warping_detail.map(detail => ({...detail, quality_id : req.params.id})), t)
     }


     if(weft_detail?.length){
        const inhouseWeftDetailsSchema = Joi.array().items(Joi.object({
            yarn_stock_company_id: Joi.number().integer().positive(),
            pano: Joi.number(),
            peak: Joi.number(),
            dobby_rpm: Joi.number(),
            production_per_day: Joi.number(),
            read: Joi.number(),
            tpm: Joi.number(),
            weft_weight: Joi.number(),
            total_weight: Joi.number(),
          }))
    
          const {  error : inhouseWeftDetailsError } = inhouseWeftDetailsSchema.validate(weft_detail);
    
          if(inhouseWeftDetailsError){
            throw new ApiError(401, inhouseWeftDetailsError)
          }
    
          await qualityMasterService.deleteInhouseWeftDetails({where : { quality_id : req.params.id}},t)
         const inhouseWeftDetails = await qualityMasterService.createInhouseWeftDetails(weft_detail.map(detail => ({...detail, quality_id : req.params.id})), t)
     }

     await t.commit()
     res.locals.message = "Inhouse quality updated successfully"
     return res.status(200).json(new ApiResponse(200, "Inhouse quality updated successfully"))
})

const getInhouseQualityList = catchAsync(async (req, res) => {
    let {page, pageSize , search , sortOn , sortOrder, company_id, machine_name, production_type, is_active} = req.query

    const condition = {company_id}
    let productionTypeCondition = { }
    if(production_type){
        productionTypeCondition.production_type = production_type
    }

    if(is_active){
        condition.is_active = is_active
    }

    if(search){
        condition[Op.or] = [
            {
                quality_name : {
                    [Op.like] : `%${search}%`
                }
            },
            {
                quality_weight : {
                    [Op.like] : `%${search}%`
                }
            }
        ]
    }


    if(machine_name){
        condition.machine_name = machine_name
    }
    
    sortOn = sortOn ? sortOn : "id"
    sortOrder = sortOrder ? sortOrder : "DESC"
    let order = [[sortOn, sortOrder]]

    const query = {
        where : condition,
        include : [
            {
                model : models.inhouse_production_type,
                where : productionTypeCondition,
                required : true
            },
            {
                model : models.inhouse_beam_rate
            },
            {
                model : models.inhouse_waraping_details,
                include : [
                    {
                        model : models.yarn_stock_company
                    }
                ]
            },
            {
                model : models.inhouse_weft_details,
                include : [
                    {
                        model : models.yarn_stock_company
                    }
                ]
            }
        ],
        distinct : true
    }

    const rows = await qualityMasterService.findAllInhouseQuality(pagination({...query, order}, {page, pageSize}));
    const count = await qualityMasterService.countInhouseQuality(query)

    return res.status(200).json(new ApiResponse(200, {rows, count}, "Inhouse quality fetch successfully"))
})

const getInhouseQualityById = catchAsync(async (req, res) => {
    const quality_id = req.params.id

    const quality = await qualityMasterService.findOneInhouseQuality({
        where : {id : quality_id},
        include : [
            {
                model : models.inhouse_production_type,
            },
            {
                model : models.inhouse_beam_rate
            },
            {
                model : models.inhouse_waraping_details,
                include : [
                    {
                        model : models.yarn_stock_company
                    }
                ]
            },
            {
                model : models.inhouse_weft_details,
                include : [
                    {
                        model : models.yarn_stock_company
                    }
                ]
            }
        ]
    })
    
    return res.status(200).json(new ApiResponse(200, {quality}, "Inhouse quality fetch successfully"))
})


const getQualityNameList = catchAsync(async (req, res) => {
    const {search} = req.query
    const condition = { is_active : true }

    if(search){
        condition[Op.or] = [
            {
                quality_name : {
                    [Op.like] : `%${search}%`
                }
            },
            {
                quality_weight : {
                    [Op.like] : `%${search}%`
                }
            }
        ]
    }
    const row = await models.quality_names.findAll({where : condition})
    
    return res.status(200).json(new ApiResponse(200, {row}, "Quality name fetch successfully"))
})

const createQualityname = catchAsync(async (req, res) => {
    const payload = req.body
    const createQualityNameSchema = Joi.object({
        quality_name : Joi.string().required(),
        quality_weight : Joi.number().required()
    })
    const {error : errorCreateQualityName} = createQualityNameSchema.validate(payload)

    if(errorCreateQualityName){
        throw new ApiError(401, errorCreateQualityName)
    }

    const existName = await models.quality_names.findOne({where : {quality_name : payload.quality_name, quality_weight : payload.quality_weight}})

    if(existName){
        throw new ApiError(401, "Quality name already exist")
    }
    const row = await models.quality_names.create(payload)
    return res.status(200).json(new ApiResponse(200, {row}, "Quality name created successfully"))
})


const createTradingQuality = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const user_id = req.user.id

    const isPermission = await permissionController.checkPermissionGranted({
        sub_module : 'trading-quality' , opration : 'create' , user_id , company_id
     })

     if(!isPermission){
        throw new ApiError(401, "Permission Denied")
     }
    const t = await models.sequelize.transaction()
    const tradingQualitySchema = Joi.object({
        quality_name: Joi.string().required(),
        quality_weight: Joi.number().positive().required(),
        quality_group: Joi.string().required(),
        vat_hsn_no: Joi.string().required(),
        machine_name: Joi.string().required(),
        production_type: Joi.string().valid('purchase/trading').required()
      });

      const {error : errorTradingQuality, value} = tradingQualitySchema.validate(req.body)

      if(errorTradingQuality){
        throw new ApiError(401, errorTradingQuality)
      }

      const existQuality = await qualityMasterService.getOneTradingQuality({where : {quality_name : value.quality_name, quality_weight : value.quality_weight, machine_name : value.machine_name}})

      if(existQuality){
        throw new ApiError(401, "Quality already exist with same machine")
      }

      const treadingQuality = await qualityMasterService.createTradingQuality({...value, created_by : user_id, company_id}, t)
      await t.commit()
      
      res.locals.message = "Trading quality created successfully"
      return res.status(200).json(new ApiResponse(200, {treadingQuality}, "Trading quality created successfully"))
})

const updateTradingQuality = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const user_id = req.user.id

    const isPermission = await permissionController.checkPermissionGranted({
        sub_module : 'trading-quality' , opration : 'update' , user_id , company_id
     })

     if(!isPermission){
        throw new ApiError(401, "Permission Denied")
     }
    const t = await models.sequelize.transaction()
    const tradingQualitySchema = Joi.object({
        quality_group: Joi.string().optional(),
        vat_hsn_no: Joi.string().optional(),
        is_active: Joi.boolean().optional()
      });

      const {error : errorTradingQuality, value} = tradingQualitySchema.validate(req.body)

      if(errorTradingQuality){
        throw new ApiError(401, errorTradingQuality)
      }

      const existQuality = await qualityMasterService.getOneTradingQuality({where : {id:  req.params.id} })

      if(!existQuality){
        throw new ApiError(401, "Quality not found")
      }

      const treadingQuality = await qualityMasterService.updateTradingQuality({...value}, {where : {id : req.params.id}}, t)
      await t.commit()
      res.locals.message = "Trading quality updated successfully"
      return res.status(200).json(new ApiResponse(200, {treadingQuality}, "Trading quality updated successfully"))
})

const getTradingQualityList = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const user_id = req.user.id
    let {page , pageSize , sortOn, sortOrder , search , machine_name} = req.query

    const condition = {company_id }
    sortOn =  sortOn ? sortOn : 'id'
    sortOrder = sortOrder ? sortOrder : 'DESC'

    if(machine_name){
        condition.machine_name = machine_name
    }

    if(search){
        condition[Op.or] = [
            {quality_name : {[Op.like] : `%${search}%`}},
            {quality_weight : {[Op.like] : `%${search}%`}},
            {machine_name : {[Op.like] : `%${search}%`}},
            {quality_group : {[Op.like] : `%${search}%`}},
        ]
    }

    let order = [[sortOn, sortOrder]]
    let query = {
        where : condition
    }

    const row = await qualityMasterService.getTradingQualityList(pagination({...query, order}, {page, pageSize}))
    const count = await qualityMasterService.countTradingQuality(query)

    return res.status(200).json(new ApiResponse(200, {row, count}, "Quality found successfully"))
})

const getTradingQualityById = catchAsync(async (req, res) => {
    const company_id = req.query.company_id
    const user_id = req.user.id
    const row = await qualityMasterService.getOneTradingQuality({where : {id: req.params.id, company_id}})

    if(!row){
        throw new ApiError(401, "Quality not found")
    }
    return res.status(200).json(new ApiResponse(200, row, "Quality found successfully"))
})

const getDesignlist = catchAsync(async (req, res) => {

    const company_id = req.query.company_id
    const row = await qualityMasterService.getDesignList({where : {company_id}})

    res.status(200).json(new ApiResponse(200, row, "Quality found successfully"))
})

const createDesignName = catchAsync(async (req, res) => {

    const company_id = req.query.company_id
    const t = await models.sequelize.transaction()

    const designNameSchema = Joi.object({
        design_name: Joi.string().required(),
    })

    const {error : errorDesignName, value} = designNameSchema.validate(req.body)
    let design = await qualityMasterService.getOneDesignName({where : {design_name : value.design_name, company_id}})
    if(!design){
        design = await qualityMasterService.createDesignName({...value, company_id}, t)
    }

    await t.commit()
    // res.locals.message = "Design name created successfully"
    res.status(200).json(new ApiResponse(200, design, "Design name created successfully"))
})

module.exports = {
  createInhouseQuality,
  updateInhouseQuality,
  getInhouseQualityList,
  getInhouseQualityById,
  getQualityNameList,
  createQualityname,
  createTradingQuality,
  updateTradingQuality,
  getTradingQualityList,
  getTradingQualityById,
  getDesignlist,
  createDesignName
};

