const models = require('../../models');
const { Op } = require("sequelize");

const createInhouseQualityDetail = async (payload, transaction) => {
    try {
        if(transaction){
            return models.inhouse_quality.create(payload,{transaction})
        }else{
            return models.inhouse_quality.create(payload)
        }
    } catch (error) {
        throw error
    }
}

const findOneInhouseQuality = async (condition) => {
    try {
        return models.inhouse_quality.findOne(condition)
    } catch (error) {
        throw error
    }
}

const updateInhouseQualityDetail = async (payload, condition, transaction) => {
    try {
        if(transaction){
            return models.inhouse_quality.update(payload, condition, { transaction })
        }else{
            return models.inhouse_quality.update(payload, condition)
        }
    } catch (error) {
        throw error
    }
}

const createInhouseProductionType = async (payload, transaction) => {
    try {
        if(transaction){
            return models.inhouse_production_type.bulkCreate(payload,{transaction})
        }else{
            return models.inhouse_production_type.bulkCreate(payload)
        }
    } catch (error) {
        throw error
    }
}

const deleteInhouseProductionType = async (condition, transaction) => {
    try {
        if(transaction){
            return models.inhouse_production_type.destroy(condition,{transaction})
        }else{
            return models.inhouse_production_type.destroy(condition)
        }
    } catch (error) {
        throw error
    }
}

const createInhouseBeamRate = async (payload, transaction) => {
    try {
        if(transaction){
            return models.inhouse_beam_rate.create(payload,{transaction})
        }else{
            return models.inhouse_beam_rate.create(payload)
        }
    } catch (error) {
        throw error
    }
}

const updateInhouseBeamRate = async (payload, condition, transaction) => {
    try {
        if(transaction){
            return models.inhouse_beam_rate.update(payload, condition, { transaction })
        }else{
            return models.inhouse_beam_rate.update(payload, condition)
        }
    } catch (error) {
        throw error
    }
}

const createInhouseWarapingDetails = async (payload, transaction) => {
    try {
        if(transaction){
            return models.inhouse_waraping_details.bulkCreate(payload,{transaction})
        }else{
            return models.inhouse_waraping_details.bulkCreate(payload)
        }
    } catch (error) {
        throw error
    }
}

const deleteInhouseWarapingDetails = async (condition, transaction) => {
    try {
        if(transaction){
            return models.inhouse_waraping_details.destroy(condition,{transaction})
        }else{
            return models.inhouse_waraping_details.destroy(condition)
        }
    } catch (error) {
        throw error
    }
}

const createInhouseWeftDetails = async (payload, transaction) => {
    try {
        if(transaction){
            return models.inhouse_weft_details.bulkCreate(payload,{transaction})
        }else{
            return models.inhouse_weft_details.bulkCreate(payload)
        }
    } catch (error) {
        throw error
    }
}
const deleteInhouseWeftDetails = async (condition, transaction) => {
    try {
        if(transaction){
            return models.inhouse_weft_details.destroy(condition,{ transaction})
        }else{
            return models.inhouse_weft_details.destroy(condition)
        }
    } catch (error) {
        throw error
    }
}

const findAllInhouseQuality = async (condition) => {
    try {
        return models.inhouse_quality.findAll(condition)
    } catch (error) {
        throw error
    }
}

const countInhouseQuality = async (condition) => {
    try {
        return models.inhouse_quality.count(condition)
    } catch (error) {
        throw error
    }
}

const getOneTradingQuality = async (condition) => {
    try {
        return models.trading_quality.findOne(condition)
    } catch (error) {
        throw error
    }
}

const createTradingQuality = async (payload, transaction) => {
    try {
        if(transaction){
            return models.trading_quality.create(payload,{transaction})
        }else{
            return models.trading_quality.create(payload)
        }
    } catch (error) {
        throw error
    }
}

const updateTradingQuality = async (payload, condition, transaction) => {
    try {
        if(transaction){
            return models.trading_quality.update(payload, condition, { transaction })
        }else{
            return models.trading_quality.update(payload, condition)
        }
    } catch (error) {
        throw error
    }
}

const getTradingQualityList = async (condition) => {
    try {
        return models.trading_quality.findAll(condition)
    } catch (error) {
        throw error
    }
}

const countTradingQuality = async (condition) => {
    try {
        return models.trading_quality.count(condition)
    } catch (error) {
        throw error
    }
}

const createDesignName = async (payload, transaction) => {
    try {
        if(transaction){
            return models.design_name_list.create(payload,{transaction})
        }else{
            return models.design_name_list.create(payload)
        }
    } catch (error) {
        throw error
    }
}

const getDesignList = async (condition) => {
    try {
        return models.design_name_list.findAll(condition)
    } catch (error) {
        throw error
    }
}

const getOneDesignName = async (condition) => {
    try {
        return models.design_name_list.findOne(condition)
    } catch (error) {
        throw error
    }
}

module.exports = {
    createInhouseQualityDetail,
    createInhouseProductionType,
    createInhouseBeamRate,
    createInhouseWarapingDetails,
    createInhouseWeftDetails,
    updateInhouseQualityDetail,
    deleteInhouseProductionType,
    updateInhouseBeamRate,
    deleteInhouseWarapingDetails,
    deleteInhouseWeftDetails,
    findOneInhouseQuality,
    findAllInhouseQuality,
    countInhouseQuality,
    getOneTradingQuality,
    createTradingQuality,
    updateTradingQuality,
    getTradingQualityList,
    countTradingQuality,
    createDesignName,
    getDesignList,
    getOneDesignName
}