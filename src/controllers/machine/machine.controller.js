const Joi = require("joi");
const catchAsync = require("../../utils/catchAsync");
const { machineService } = require("../../services");
const { ApiResponse } = require("../../utils/apiResponse");
const ApiError = require("../../utils/apiError");
const models = require("../../models");
const  permissionController  = require("../permission.controller");

const createMachine = catchAsync(async (req,res) => {
  const company_id = req.query.company_id
  const permission = await permissionController.checkPermissionGranted({
    sub_module : 'machine' , opration : 'create' , user_id : req.user.id , company_id
  })

  if(!permission){
    throw new ApiError(401, "Permission Denied")
  }

    const t = await models.sequelize.transaction();
    const machineSchema = Joi.object({
        machine_type: Joi.string().required().valid(
            'other',
            'purchase/trading',
            'production'
          ).required(),
        machine_name: Joi.string().required(),
        no_of_machines: Joi.number().integer().min(1).required(),
        no_of_employees: Joi.number().integer().min(0).required(),
        company_id: Joi.number().integer().min(1).required(),
      });

      const { value ,error } = machineSchema.validate(req.body);


      if(error){
          throw new ApiError(401, error)
      }

      const existMachine = await machineService.findOneMachine({
        where : {
            machine_name : value.machine_name,
            company_id :  req.query.company_id
        }
      })

      if(existMachine){
        throw new ApiError(409, "machine is alredy exist with same name")
      }

      let machine_name = await machineService.findOneMachineName({where : {machine_name : value.machine_name , machine_type : value.machine_type}})
      if(!machine_name){
        // throw new ApiError(404, "machine name not found")
        machine_name = await machineService.createMachineTypewithName({machine_name : value.machine_name , machine_type : value.machine_type})
      }

      const machine = await machineService.createMachine({...value, machine_name_id : machine_name.id},t)
      await t.commit() 
      res.locals.message = "Machine created successfully"
      return res.status(200).json(new ApiResponse(200, {machine}, "Machine created successfully"))
})


const getMachines = catchAsync(async (req,res) => { 
  let {page,pageSize, search,sortOn,sortOrder, machine_name, machine_type} = req.query
  const company_id = req.params.company_id
   const condition = {company_id}
   if(sortOn && sortOrder){
    sortOn = sortOn
    sortOrder = sortOrder
   }else{
    sortOn = "id"
    sortOrder = "DESC"
   }

   if(machine_name){
    condition.machine_name = machine_name
   }

   if(machine_type){
    condition.machine_type = machine_type
   }
   
  if(search){
    condition[Op.or] = {
        [Op.or]: [{
            machine_name: {
                [Op.like]:  `%${search}%`,
            },
        },
        {
            machine_type: {
                [Op.like]: `%${search}%`,
            },
        },
        ]
    }
  }
  let order = [[sortOn, sortOrder]]
  const machineList = await machineService.getAllMachines(condition,{page,pageSize},order)

  return res.status(200).json(new ApiResponse(200, {machineList}, "Machine list fetch successfully"))

})

const getMachineById = catchAsync(async (req,res) => {
    const machine_id = req.params.id
    const machine = await machineService.findOneMachine({
        where : {id : machine_id}
    })
    return res.status(200).json(new ApiResponse(200, {machine}, "machine fetch successfully"))
})

const updateMachine = catchAsync(async (req,res) => {
  const t = await models.sequelize.transaction();
  
  const permission = await permissionController.checkPermissionGranted({
    sub_module : 'machine' , opration : 'update' , user_id : req.user.id , company_id : req.query.company_id
  })

  if(!permission){
    throw new ApiError(401, "Permission Denied")
  }


  const machine_id = req.params.id
  const machineSchema = Joi.object({
    machine_type: Joi.string().required().valid(
        'other',
        'purchase/trading',
        'production'
      ).optional(),
    machine_name: Joi.string().optional(),
    no_of_machines: Joi.number().integer().min(1).optional(),
    no_of_employees: Joi.number().integer().min(0).optional(),
    is_active: Joi.boolean().optional(),
  });

  const { value ,error } = machineSchema.validate(req.body);
  
  if(error){
    throw new ApiError(401, error)
  }
  let machine_name;
  if(value.machine_name && value.machine_type){
    machine_name = await machineService.findOneMachineName({where : {machine_name : value.machine_name , machine_type : value.machine_type}})
    value.machine_name_id = machine_name.id
    if(!machine_name){
      throw new ApiError(404, "Machine name not found")
    }
  }
  const machine = await machineService.updateMachine({...value}, {where : {id : machine_id}},t)
  await t.commit()
  res.locals.message = "Machine updated successfully"
  return res.status(200).json(new ApiResponse(200, {machine}, "Machine updated successfully"))    
})

const deleteMachine = catchAsync(async (req,res) => {
    const t = await models.sequelize.transaction();
   
    const permission = await permissionController.checkPermissionGranted({
      sub_module : 'machine' , opration : 'delete' , user_id : req.user.id , company_id
    })
  
    if(!permission){
      throw new ApiError(401, "Permission Denied")
    }

  const machine_id = req.params.id
  const machine = await machineService.deleteMachine({where : {id : machine_id}})
  await t.commit()
  res.locals.message = "Machine deleted successfully"
  return res.status(200).json(new ApiResponse(200, {machine}, "Machine deleted successfully"))
})

const getMachineTypeList = catchAsync(async (req,res) => {
  const machine_type = req.query.machine_type
  const machineType = await machineService.getMachineTypeList({
    where : {machine_type}
  })
  return res.status(200).json(new ApiResponse(200, {machineType}, "Machine type list fetch successfully"))  
})

const createMachineTypewithName = catchAsync(async (req,res) => {
  const {machine_type,machine_name} = req.body
  const machineType = await machineService.createMachineTypewithName({
    machine_type,
    machine_name
  })  
  return res.status(200).json(new ApiResponse(200, {machineType}, "Machine type created successfully"))
})

module.exports = {
    createMachine,
    getMachines,
    getMachineById,
    updateMachine,
    getMachineTypeList,
    createMachineTypewithName,
    deleteMachine
}