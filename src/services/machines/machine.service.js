const models = require('../../models');
const pagination = require('../../utils/pagination');

const createMachine = async (payload, transaction)=>{
    try {
        console.log(payload)
        if(transaction){
            return await models.machines.create(payload,{transaction})
        }
        return await models.machines.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const findOneMachine = async (query)=>{
  try {
    return await models.machines.findOne(query);
  } catch (error) {
    console.log('error ocure in findOneUser',error)
    throw error
  }
}

const getAllMachines = async (condition,{page,pageSize},order)=>{
    console.log(condition, 'condition')
    const rows = await models.machines.findAll(pagination({
        where : condition, order
    },{page,pageSize}))

    const count = await models.machines.count({where : condition})

    return {rows , count}
}

const updateMachine =  async (payload, condition, transaction) => {
    try {
        let res;
        if(transaction){
           res = await models.machines.update(payload , condition, { transaction})
        }else{
            res = await models.machines.update(payload , condition)
        }
        return await models.machines.findOne(condition);
    } catch (error) {
        throw error
    }
};

const deleteMachine = async (condition,transaction)=>{
    try {
        if(transaction){
            return await models.machines.destroy(condition , {transaction})
        }
        return await models.machines.destroy(condition)
    } catch (error) {
        console.log('error ocure in deleteMachine',error)
        throw error
    }
}

const getMachineTypeList = async (query)=>{
    try {
        return await models.machine_names.findAll(query)
    } catch (error) {
        console.log('error ocure in getMachineTypeList',error)
        throw error
    }
}

const findOneMachineName = async (query)=>{
    try {
        return await models.machine_names.findOne(query)
    } catch (error) {
        console.log('error ocure in findOneMachineName',error)
        throw error
    }
}

const createMachineTypewithName = async (payload)=>{
    try {
        return await models.machine_names.create(payload)
    } catch (error) {
        console.log('error ocure in createMachineTypewithName',error)
        throw error
    }
}

module.exports = {
    createMachine,
    findOneMachine,
    getMachineTypeList,
    createMachineTypewithName,
    findOneMachineName,
    getAllMachines,
    updateMachine,
    deleteMachine
}