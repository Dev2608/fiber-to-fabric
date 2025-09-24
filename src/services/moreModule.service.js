const models =  require('../models')

const createGatePass = async (payload, transaction) => {
    try {
        if(transaction){
            return await models.gate_pass.create(payload, {transaction})
        }
        return await models.gate_pass.create(payload)
    } catch (error) {
        throw error
    }
}

const findOneGatePass = async (condition) => {
    try {
        return await models.gate_pass.findOne(condition)   
    } catch (error) {
        throw error
    }
}

const deleteGatePass = async (condition, transaction) => {
    try {
        if(transaction){
            
            return await models.gate_pass.destroy(condition, {transaction})
        }
        return await models.gate_pass.destroy(condition)
    } catch (error) {
        throw error
    }
}

const deleteGatePaassDetails = async (condition, transaction) => {
    try {
        if(transaction){
            return await models.gate_pass_details.destroy(condition, {transaction})
        }
        return await models.gate_pass_details.destroy(condition)
    } catch (error) {
        throw error
    }
} 


const findAllGatePass =  async (query = {}) => {
    try {
        return await models.gate_pass.findAll(query)
    } catch (error) {
        throw error
    }
}

const countGatePass =  async (query = {}) => {
    try {
        return await models.gate_pass.count(query)
    } catch (error) {
        throw error
    }
}

const updateGatePass = async (payload, condition, transaction) => {
    try {
        if(transaction){
            return await models.gate_pass.update(payload, condition, {transaction})
        }
        return await models.gate_pass.update(payload, condition)
    } catch (error) {
        throw error
    }
}

const createGatePassDetail = async (payload, transaction) => {
    try {
        if(transaction){
            return await models.gate_pass_details.bulkCreate(payload, {transaction})
        }
        return await models.gate_pass_details.bulkCreate(payload)
    } catch (error) {
        throw error
    }
}


module.exports = {
    createGatePass,
    findOneGatePass,
    deleteGatePass,
    deleteGatePaassDetails,
    findAllGatePass,
    countGatePass,
    updateGatePass,
    createGatePassDetail
}