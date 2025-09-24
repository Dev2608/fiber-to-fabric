const models = require('../models')
const catchAsync = require('../utils/catchAsync')
const pagination = require('../utils/pagination')

const createUser = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.users.create(payload,{transaction})
        }
        return models.users.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const updateUser = async (payload, condition , transaction)=>{
    try {
        let res;
        if(transaction){
             res = await models.users.update(payload , condition, {transaction} )
             return await models.users.findOne(condition, {transaction})
            }else{
            res = await models.users.update(payload , condition)
            return await models.users.findOne(condition)
        }
    } catch (error) {
        console.log('error ocure in update user',error)
        throw error
    }
}

const findOneUser = async (query)=>{
  try {
    return await models.users.findOne(query);
  } catch (error) {
    console.log('error ocure in findOneUser',error)
    throw error
  }
}

const getAllUsers  = async (conditions , {page ,pageSize},order) => {
    try {
        const query = pagination({
            where: conditions,order
        }, { page, pageSize })
        const rows = await models.users.findAll(query)
        const count = await models.users.count({where : conditions})
        return { rows, count }
    } catch (error) {
        throw error
    }
};

const userList = async (query) => {
    try {
        return await models.users.findAll(query)
    } catch (error) {
        throw error
    }
}

const countUsers = async (query) => {
    try {
        return await models.users.count(query)
    } catch (error) {
        throw error
    }
}


const getUserList  = async (query) => {
    try {
        return await models.users.findAll(query)
    } catch (error) {
        throw error
    }
}

module.exports = {
    findOneUser,
    createUser,
    updateUser,
    getAllUsers,
    countUsers,
    getUserList,
    userList
}