const models = require('../models');
const { Op } = require("sequelize");
// const pagination = require("../../utils/pagination");

const fetchPermissions = async (query) => {
    try{
        return await models.main_modules.findAll(query)
    }catch(err){
        throw err
    }
}

const fetchAllModulePermissions = async (query)=>{
    try {
        return await models.module_permissions.findAll(query)
    } catch (error) {
        console.log('error ocure in fetchService',error)
        throw error
    }
}

const fetchModule = async (query)=>{
    try {
        return await models.sub_modules.findOne(query)
    } catch (error) {
        console.log('error ocure in fetchService',error)
        throw error
    }
}


const getModulePermissionByCompanyId = async (query)=>{
    try {
        return await models.module_permissions.findOne(query)
    } catch (error) {
        console.log('error ocure in fetchService',error)
        throw error
    }
}

const updatePermission = async (payload , condition , transaction)=>{
    let res = null
    try {
        if(transaction){
            res = await models.module_permissions.update(payload, condition, {transaction})
        }else{
            res = await models.module_permissions.update(payload, condition)
        }
        return await models.module_permissions.findOne(condition)
    }catch(error){
        console.log(error)
        throw error
    }
}

const createPermission = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.module_permissions.create(payload,{transaction})
        }
        return models.module_permissions.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

module.exports = {
    fetchPermissions,
    fetchAllModulePermissions,
    fetchModule,
    getModulePermissionByCompanyId,
    updatePermission,
    createPermission
}