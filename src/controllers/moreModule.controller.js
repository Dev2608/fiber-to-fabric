const catchAsync = require("../utils/catchAsync");
const {moreModuleService} = require("../services");
const models = require("../models");
const pagination = require("../utils/pagination");
const Joi = require("joi");
const ApiError = require("../utils/apiError");
const { ApiResponse } = require("../utils/apiResponse");
const { QueryTypes, Op } = require("sequelize");
const moment = require("moment");
const { createDateRange } = require("../utils/fromAndToParser");

const createGatePass = catchAsync(async (req, res) => {
  const user_id = req.user.id
  const company_id = req.query.company_id

  const gatePassDetailsSchema = Joi.object({
    particular: Joi.string().required(),
    piece: Joi.number().integer().positive().required(),
    quality: Joi.number().positive().required(),
    problem_in_material: Joi.string().allow('').optional()
  });
  
  const gatePassSchema = Joi.object({
    sr_no: Joi.number().integer().positive().optional(),
    person_name: Joi.string().required(),
    company_name: Joi.string().required(),
    address: Joi.string().required(),
    gate_pass_date: Joi.date().iso().required(),
    is_returnable: Joi.boolean().default(false),
    status: Joi.string().valid('received', 'pending').default('pending').required(),
    gate_pass_details: Joi.array().items(gatePassDetailsSchema)
  });

  const { value, error } = gatePassSchema.validate(req.body);

  if (error) {
    throw new ApiError(400, error)
  }

  const countGatePass =  await moreModuleService.countGatePass({where : { company_id }})
  value.sr_no = countGatePass + 1

  const gatePass = await moreModuleService.createGatePass({
      ...value, company_id, created_by : user_id 
  })

  const gatePassDetail = await moreModuleService.createGatePassDetail(value.gate_pass_details.map(item => ({...item, gate_pass_id : gatePass.id})))

  res.locals.message = 'GatePass created successfully';
  return res.status(200).json(new ApiResponse(200, {...gatePass.dataValues, gatePassDetail}, "GatePass created successfully"))

})


const getGatePassList = catchAsync(async (req, res) => {
    let {page, pageSize , sortOn, sortOrder , search} = req.query
    const company_id = req.query.company_id

    const condition = {
        company_id 
    }
    
    sortOn = sortOn ? sortOn : 'id'
    sortOrder = sortOrder ? sortOrder : 'DESC'

    let order = [[sortOn, sortOrder]]

    if(search) {
        condition[Op.or] = [
            {
                sr_no: {
                    [Op.like]: `%${search}%`
                },
                person_name: {
                    [Op.like]: `%${search}%`
                },
                company_name: {
                    [Op.like]: `%${search}%`
                },
                address: {
                    [Op.like]: `%${search}%`
                },
                gate_pass_date: {
                    [Op.like]: `%${search}%`
                },
                status: {
                    [Op.like]: `%${search}%`
                },
            }
        ]
    }

    const query = {
        where : condition,
        include : [
            {
                model : models.gate_pass_details,
            }
        ],
        distinct : true
    }
    const rows = await moreModuleService.findAllGatePass(pagination({...query, order}, {page, pageSize}))
    const count = await moreModuleService.countGatePass(query)

    res.status(200).json(new ApiResponse(200, {rows, count}, "GatePass fetch successfully"))
})

const updateGatePass = catchAsync(async (req, res) => {
    const gate_pass_id = req.params.id
    const user_id = req.user.id
    const company_id = req.query.company_id

    const gatePassSchema = Joi.object({
        status : Joi.string().valid('received', 'pending').required()
    })

    const { value, error } = gatePassSchema.validate(req.body);

    if (error) {
        throw new ApiError(401, error)
    }

    const gatePass = await moreModuleService.updateGatePass({
        ...value
    }, {where : {id : gate_pass_id, company_id}})
    
    res.locals.message = 'GatePass updated successfully';
    res.status(200).json(new ApiResponse(200, {gatePass}, "GatePass updated successfully"))
})

const getGatePassById = catchAsync(async (req, res) => {
    const gate_pass_id = req.params.id

    const gatePass = await moreModuleService.findOneGatePass({
        where : {
            id : gate_pass_id
        },
        include : [
            {
                model : models.gate_pass_details,
                as : 'gate_pass_details'
            }
        ]
    })

    if(!gatePass) {
        throw new ApiError(404, "GatePass not found")
    }

    res.status(200).json(new ApiResponse(200, {gatePass}, "GatePass fetch successfully"))
})

const deleteGatePass = catchAsync(async (req, res) => {
    const gate_pass_id = req.params.id

    const gatePass = await moreModuleService.findOneGatePass({
        where : {
            id : gate_pass_id
        }
    })

    if(!gatePass) {
        throw new ApiError(404, "GatePass not found")
    }
    await moreModuleService.deleteGatePaassDetails({where : {gate_pass_id}})
    await moreModuleService.deleteGatePass({where : {id : gate_pass_id}})

    res.locals.message = "GatePass deleted successfully"
    return res.status(200).json(new ApiResponse(200, {}, "GatePass deleted successfully"))
})

const getMillgineList = catchAsync(async (req, res) => {
    let search = req.query.search
    const millgineList = await models.sequelize.query(`
            SELECT 
                gpm.code,
                gpm.description, 
                SUM(gpm.quantity) AS total_quantity, 
                SUM(gpm.pis) AS total_pis, 
                SUM(gpm.amount) AS total_amount,
                SUM(gpm.used_quantity) AS used_quantity,
                SUM(gpm.used_pis) AS used_pis
            FROM 
                general_purchase_millgines gpm
            JOIN 
                general_purchase_entries gpe 
                ON gpm.general_purchase_entry_id = gpe.id
            WHERE 
                gpe.company_id=${req.query.company_id} AND gpe.deletedAt IS NULL AND gpm.deletedAt IS NULL
            GROUP BY 
                gpm.code, gpm.description;`,{
        type : QueryTypes.SELECT
    })


    if(search){
        millgineList.filter(millgine => (`${millgine.code}`).toLowerCase().includes(search.toLowerCase()) || millgine.description.toLowerCase().includes(search.toLowerCase()))
    }
    res.status(200).json(new ApiResponse(200, {millgineList}, "Millgine list fetch successfully"))
})

const updateMillgine = catchAsync(async (req, res) => {
    const code = req.params.code
    const company_id = req.query.company_id

    const schema = Joi.object({
        used_quantity : Joi.number().integer().positive().required(),
        used_pis : Joi.number().integer().positive().required(),
    })

    const { value, error } = schema.validate(req.body);

    if (error) {
        throw new ApiError(400, error)
    }

    const millgineValue = await models.sequelize.query(`
        SELECT gpm.id FROM general_purchase_millgines gpm 
        JOIN general_purchase_entries gpe ON gpm.general_purchase_entry_id=gpe.id
        WHERE gpe.company_id=2 AND gpe.deletedAt IS NULL AND gpm.deletedAt IS NULL AND gpm.code='${code}'
        limit 1;
        `, {
        type : QueryTypes.SELECT
    })

    const millgine = await models.general_purchase_millgines.update({
        ...req.body
    }, {where : { id : millgineValue[0].id}})
    
    res.locals.message = 'Millgine updated successfully';
    res.status(200).json(new ApiResponse(200, {millgine}, "Millgine updated successfully"))
})

const createMillgineAudit = catchAsync(async (req, res) => {

    const user_id = req.user.id
    const company_id = req.query.company_id
    const millgineCostAuditSchema = Joi.object({
        for_machine: Joi.boolean().required(),
        code: Joi.number().optional(),
        quantity: Joi.number().required(),
        pcs: Joi.number().integer().required(),
        amount: Joi.number().required(),
        remark: Joi.string().optional().allow(null),
        createdAt: Joi.string().optional(),
      });

      const {value, error} = millgineCostAuditSchema.validate(req.body)

      if(error){
        throw new ApiError(400, error)
      }

      const millgineCostAudit = await models.millgine_cost_audit.create({...value, company_id, created_by : user_id})

      res.locals.message = "Millgine audit created successfully"
      res.status(200).json(new ApiResponse(200, {millgineCostAudit}, "Millgine audit created successfully"))
})

const getMillgineReport = catchAsync(async (req, res) => {

    if(!req.query.fromDate || !req.query.toDate) {
        const today = moment().startOf('day');
        req.query.fromDate = req.query.fromDate || today.toISOString();
        req.query.toDate = req.query.toDate || today.endOf('day').toISOString();
    }
    const machineWiseAudit = await models.millgine_cost_audit.findAll({
        where : {
            for_machine : true,
            createdAt : createDateRange(req.query.fromDate, req.query.toDate),
            company_id : req.query.company_id
        },
        include : [
            {
                model : models.users
            }
        ]
    })

    const allAudit = await models.millgine_cost_audit.findAll({
        where : {
            createdAt : createDateRange(req.query.fromDate, req.query.toDate),
            company_id : req.query.company_id
        },
        include : [
            {
                model : models.users
            }
        ]
    })
    res.status(200).json(new ApiResponse(200, {machineWiseAudit, allAudit}, "Millgine list fetch successfully"))
})

const deleteMillgineAudit = catchAsync(async (req, res) => {
    const millgineCostAudit = await models.millgine_cost_audit.findOne({
        where : {
            id : req.params.id,
            company_id : req.query.company_id
        }
    })

    if(!millgineCostAudit){
        throw new ApiError(404, "Millgine audit not found")
    }

    await models.millgine_cost_audit.destroy({
        where : {
            id : req.params.id,
            company_id : req.query.company_id
        }
    })

    res.status(200).json(new ApiResponse(200, {}, "Millgine audit deleted successfully"))

})

const getMaterialList = catchAsync(async (req, res) => {
    const materialList = await models.material_store.findAll({
        where : {
            company_id : req.query.company_id
        }
    })
    res.status(200).json(new ApiResponse(200, {materialList}, "Material list fetch successfully"))
})

const updateMaterialStore = catchAsync(async (req, res) => {
    const materialStoreValidation = Joi.array().items(
        Joi.object({
          particular_name: Joi.string().allow(null, ''),
          total: Joi.number().precision(2).allow(null),
          in_use: Joi.number().precision(2).allow(null),
          empty: Joi.number().precision(2).allow(null),
        })
      );

    const {value, error} = materialStoreValidation.validate(req.body)

    if(error){
        throw new ApiError(400, error)
    }

    await models.material_store.destroy({where : {company_id : req.query.company_id}})
    const material = await models.material_store.bulkCreate(value.map((item) => ({...item, created_by : req.user.id, company_id : req.query.company_id})))
    res.status(200).json(new ApiResponse(200, {material}, "Material updated successfully"))
})

module.exports = {
    createGatePass,
    getGatePassList,
    getGatePassById,
    deleteGatePass,
    updateGatePass,
    getMillgineList,
    updateMillgine,
    createMillgineAudit,
    getMillgineReport,
    deleteMillgineAudit,
    getMaterialList,
    updateMaterialStore
}