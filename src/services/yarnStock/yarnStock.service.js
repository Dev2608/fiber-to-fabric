const { QueryTypes } = require('sequelize')
const models = require('../../models')
const ApiError = require('../../utils/apiError')
const pagination = require('../../utils/pagination')


const createYarnCampany = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.yarn_stock_company.create(payload,{transaction})
        }
        return models.yarn_stock_company.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const findOneYarnCompany = async (condition) =>{
    try {
        return models.yarn_stock_company.findOne(condition)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const updateYarnCompany = async (payload, condition, transaction)=>{
    let res = null
    try {
        if(transaction){
            res = await models.yarn_stock_company.update(payload, condition, {transaction})
        }else{
            res = await models.yarn_stock_company.update(payload, condition)
        }
        return await models.yarn_stock_company.findOne(condition)
    } catch (error) {
        console.log(error)
        throw error
    }
}

const getAllYarnCompany = async (condition, {page, pageSize},order) =>{
    try {
        let query = pagination({where : condition,order}, { page, pageSize })
        let rows = await models.yarn_stock_company.findAll(query)
        let count = await models.yarn_stock_company.count({where : condition})
        return { rows, count }
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const getYarnDropDownQuery = async (query)=>{
    try {
        return await models.yarn_stock_company.findAll(query)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const getYarnCompanyCount = async (query)=>{
    try {
        return await models.yarn_stock_company.count(query)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const deleteYarnCompany = async (condition, transaction)=>{
    try {
        if(transaction){
            return await models.yarn_stock_company.destroy( condition ,{transaction})
        }
        return await models.yarn_stock_company.destroy(condition)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}




// yarn subtype 
const findOneYarnSubType = async (condition) =>{
    try {
        return models.yarn_sub_types.findOne(condition)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const createYarnSubType = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.yarn_sub_types.create(payload,{transaction})
        }
        return models.yarn_sub_types.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const getAllYarnSubType = async () =>{
    try {
        return await models.yarn_sub_types.findAll()
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

//  yarn color 
const findOneYarnColor = async (condition) =>{
    try {
        return models.yarn_colors.findOne(condition)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const createYarnColor = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.yarn_colors.create(payload,{transaction})
        }
        return models.yarn_colors.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const getAllYarnColor = async () =>{
    try {
        return await models.yarn_colors.findAll()
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

// yarn company report
const createYarnStockReport = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.yarn_stock_reports.create(payload,{transaction})
        }
        return models.yarn_stock_reports.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const deleteYarnStockReport = async (condition, transaction)=>{
    try {
        if(transaction){
            return models.yarn_stock_reports.destroy( condition ,{transaction})
        }
        return models.yarn_stock_reports.destroy(condition)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const findOneYarnStockReport = async (query) =>{
    try {
        return models.yarn_stock_reports.findOne(query)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const updateYarnStockReport = async (payload, condition, transaction)=>{
    let res 
    try {
        if(transaction){
            res = await models.yarn_stock_reports.update(payload, condition, {transaction})
        }else{
            res = await models.yarn_stock_reports.update(payload, condition)
        }
        return await models.yarn_stock_reports.findOne(condition)
    } catch (error) {
        console.log(error)
        throw error
    }
}

const getAllYarnStockReport = async (condition = {}, companyCondition, {page, pageSize}, order) =>{
    try {

        let query = pagination({where : condition,order , include : [{model : models.yarn_stock_company, where : companyCondition , required : true}]}, { page, pageSize })
        let rows = await models.yarn_stock_reports.findAll(query)
        let count = await models.yarn_stock_reports.count({where : condition , include : [{model : models.yarn_stock_company, where : companyCondition , required : true}]})
        return { rows, count }
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}


const createYarnRecive = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.yarn_receive_challans.create(payload,{transaction})
        }
        return models.yarn_receive_challans.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const findYarnReciveById = async (condition) =>{
    try {
        return models.yarn_receive_challans.findOne(condition)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const updateyarnReciveById = async (payload, condition, transaction)=>{
    let res 
    try {
        if(transaction){
            res = await models.yarn_receive_challans.update(payload, condition, {transaction})
        }else{
            res = await models.yarn_receive_challans.update(payload, condition)
        }
        return await models.yarn_receive_challans.findOne(condition)
    } catch (error) {
        console.log(error)
        throw error
    }
}

const yarnReciveDelete = async (query, transaction) =>{
    let res = await models.yarn_receive_challans.findOne(query)
    try {
        if(transaction){
            res = await models.yarn_receive_challans.destroy(query, {transaction})
        }else{
            res = await models.yarn_receive_challans.destroy(query)
        }
        return res
    } catch (error) {
        console.log(error)
        throw error
    }
}

const getAllYarnRecive = async (query) =>{
    try {
        return await models.yarn_receive_challans.findAll(query)
    } catch (error) {
        throw error
    }
}

const getAllYarnReciveCount = async (query) =>{
    try {
        return await models.yarn_receive_challans.count(query)
    } catch (error) {
        throw error
    }
}

const validateYarnReciveBillCalucation = async (value) => {
    let yarnFreight = value.freight_value

    if(!yarnFreight && value.order_id){
        let yarnOrder = await models.yarn_orders.findOne({
            where : {id : value.order_id}
        })
        yarnFreight = yarnOrder.freight
    }

    let receive_quantity = value.receive_quantity
    
    if(!receive_quantity && value.yarn_challan_id){
        let challan = await models.yarn_receive_challans.findOne({
            where : {id : value.yarn_challan_id}
        })

        receive_quantity = challan.receive_quantity
    }
    



    if(value.quantity_amount !== (receive_quantity * value.quantity_rate)){
        throw new ApiError(400, 'quantity amount not match')
    }
    if(value.freight_amount !== (receive_quantity * yarnFreight)){
        throw new ApiError(400, 'freight amount not match')
    }
    let qualityPlusFreight = value.quantity_amount + value.freight_amount
    let discountAmountToless;
    if(!value.is_discount){
        discountAmountToless = (receive_quantity * value.discount_brokerage_value)
        let discount_brokerage_amount = qualityPlusFreight - discountAmountToless 
        if(discount_brokerage_amount !== value.discount_brokerage_amount){
            throw new ApiError(400, 'discount brokerage amount not match')
        }
    }else{
        discountAmountToless = (value.quantity_amount * value.discount_brokerage_value)/100       
      let discount_brokerage_amount = qualityPlusFreight - discountAmountToless
      if(discount_brokerage_amount !== value.discount_brokerage_amount){
          throw new ApiError(400, 'discount brokerage amount not match')
      }
    }

    let afterDiscount = value.quantity_amount + value.freight_amount - discountAmountToless
    let SGST_amount = (afterDiscount * value.SGST_value)/100 
    let CGST_amount = (afterDiscount * value.CGST_value)/100
    let IGST_amount = (afterDiscount * value.IGST_value)/100

    if(SGST_amount !== value.SGST_amount){
        throw new ApiError(400, 'SGST amount not match')
    }
    if(CGST_amount !== value.CGST_amount){
        throw new ApiError(400, 'CGST amount not match')
    }
    if(IGST_amount !== value.IGST_amount){
        throw new ApiError(400, 'IGST amount not match')
    }

    let beforeTCS = afterDiscount + SGST_amount + CGST_amount + IGST_amount
    let TCS_Amount = (beforeTCS * value.TCS_value)/100
    console.log(areEqual(TCS_Amount, value.TCS_amount,0.0001))
    if(!areEqual(TCS_Amount.toFixed(1), value.TCS_amount.toFixed(1))){
        throw new ApiError(400, 'TCS amount not match')
    }

    let net_amount = beforeTCS + TCS_Amount

    const originalNumber = net_amount;
    const roundedNumber = Math.round(originalNumber);
    const roundoffValue = (roundedNumber - originalNumber).toFixed(2);
    if(net_amount !== value.net_amount){
        throw new ApiError(400, 'net amount not match')
    }

    let afterTDS = value.net_amount - value.TDS_amount

    if(afterTDS !== value.after_TDS_amount){
        throw new ApiError(400, 'after TDS amount not match')
    }

    return true
    
}

const createYarnReciveBill = async (value, transaction) => {
    try {
        if(transaction){
            return await models.yarn_bills.create(value, {transaction})
        }else{
            return await models.yarn_bills.create(value)
        }
    } catch (error) {
        console.log(error)
        throw error
    }
}

const updateYarnReciveBill = async (value, query, transaction) => {
    try {
        let res = null
        if(transaction){
            res= await models.yarn_bills.update(value, query, {transaction})
        }else{
            res= await models.yarn_bills.update(value, query)
        }
        return await models.yarn_bills.findOne(query)
    } catch (error) {
        console.log(error)
        throw error
    }
}

const findOneYarnReciveBill = async (query) => {
    try {
        return await models.yarn_bills.findOne(query)
    } catch (error) {
        throw error
    }
}

function areEqual(num1, num2, epsilon = Number.EPSILON) {
    return Math.abs(num1 - num2) < epsilon;
}


const deleteYarnReciveBill = async (query, transaction) => {
    try {
        return await models.yarn_bills.destroy(query, {transaction})
    } catch (error) {
        console.log(error)
        throw error
    }
}

const findAllYarnReciveBill = async (query) => {
    try {
        return await models.yarn_bills.findAll(query)
    } catch (error) {
        throw error
    }
}

const countYarnReciveBill = async (query) => {
    try {
        return await models.yarn_bills.count(query)
    } catch (error) {
        throw error
    }
}

const getAllYarnCompanyBysearch = async (search) => {
    try {
        let res = await models.sequelize.query(`
        SELECT id
        FROM yarn_stock_company
        WHERE
        yarn_company_name LIKE '%${search}%'
        OR luster_type LIKE '%${search}%'
        OR yarn_denier LIKE '%${search}%'
        OR filament LIKE '%${search}%';
        `, {
            type : QueryTypes.SELECT
        })
        return res.map(res => res.id)
    } catch (error) {
        throw error
    }
}

module.exports = {
    createYarnCampany,
    findOneYarnCompany,
    findOneYarnSubType,
    createYarnSubType,
    findOneYarnColor,
    createYarnColor,
    updateYarnCompany,
    getAllYarnCompany,
    getAllYarnSubType,
    getAllYarnColor,
    createYarnStockReport,
    findOneYarnStockReport,
    updateYarnStockReport,
    getAllYarnStockReport,
    deleteYarnCompany,
    getYarnDropDownQuery,
    getYarnCompanyCount,
    createYarnRecive,
    findYarnReciveById,
    updateyarnReciveById,
    yarnReciveDelete,
    getAllYarnRecive,
    getAllYarnReciveCount,
    validateYarnReciveBillCalucation,
    createYarnReciveBill,
    findOneYarnReciveBill,
    updateYarnReciveBill,
    deleteYarnReciveBill,
    findAllYarnReciveBill,
    countYarnReciveBill,
    getAllYarnCompanyBysearch,
    deleteYarnStockReport
}