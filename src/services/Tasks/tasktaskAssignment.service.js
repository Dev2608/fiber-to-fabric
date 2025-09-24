const models = require('../../models')
const pagination = require('../../utils/pagination')


const createTaskAssignment = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.task_assignments.create(payload,{transaction})
        }
        return await models.task_assignments.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const updateTaskAssignment = async ( payload, condition, transaction)=>{
    let res;
    if(transaction){
        res = await models.task_assignments.update(payload, condition, {transaction})
    }else{
        res = await models.task_assignments.update(payload, condition)
    }
    return await models.task_assignments.findOne(condition)
}

const findOneTaskAssignment = async (condition)=>{
    try {
        return await models.task_assignments.findOne(condition)
    } catch (error) {
        throw error
    }
}

const findAllTaskAssignment1 = async (condition, { page , pageSize},order)=>{
    try {
        let query = pagination({where : condition,order}, { page, pageSize })
        let rows = await models.task_assignments.findAll(query)
        let count = await models.task_assignments.count({where : condition})
        return { rows, count }
    } catch (error) {
        throw error
    }
}

const findAllTaskAssignment = async (query)=>{
    try {
        return await models.task_assignments.findAll(query)
    } catch (error) {
        throw error
    }
}

const countTaskAssignment = async (query)=>{
    try {
        return await models.task_assignments.count(query)
    } catch (error) {
        throw error
    }
}

const deleteTaskAssignment = async (condition, transaction)=>{
    try {
        let task = await findOneTaskAssignment(condition)
        let res;
        if(transaction){
             res = await models.task_assignments.destroy( condition, {transaction})
             
        }else{
            res = await models.task_assignments.destroy(condition)
        }
        if(res){
            return task
        }
        throw new Error('task Fail To delete')
    } catch (error) {
        throw error
    }
}


module.exports = {
    createTaskAssignment,
    updateTaskAssignment,
    findOneTaskAssignment,
    findAllTaskAssignment,
    deleteTaskAssignment,
    countTaskAssignment
}