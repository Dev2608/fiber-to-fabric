const models = require('../../models')
const ApiError = require('../../utils/apiError')

const createPurchaseTaka = async (payload, transaction) => {
    try {
        if(transaction){
            return models.purchase_taka_challan.create(payload,{transaction})
        }else{
            return models.purchase_taka_challan.create(payload)
        }
    } catch (error) {
        throw error
    }
}

const updatePurchaseTaka = async (payload, condition, transaction) => {
    try {
        if(transaction){
            return await models.purchase_taka_challan.update(payload, condition, { transaction })
        }else{
            return await models.purchase_taka_challan.update(payload, condition)
        }
    } catch (error) {
        throw error
    }
}

const createPurchaseTakaDetails = async (payload, transaction) => {
    try {
        if(transaction){
            return models.purchase_challan_detail.bulkCreate(payload,{transaction})
        }else{
            return models.purchase_challan_detail.bulkCreate(payload)
        }
    } catch (error) {
        throw error
    }
}

const deletePurchaseTakaDetails = async (condition, transaction) => {
    try {
        if(transaction){
            return models.purchase_challan_detail.destroy(condition,{ transaction})
        }else{
            return models.purchase_challan_detail.destroy(condition)
        }
    } catch (error) {
        throw error
    }
}

const findOnePurchaseTaka = async (query) => {
    try {
        return models.purchase_taka_challan.findOne(query)
    } catch (error) {
        throw error
    }
}

const deletePurchaseTaka = async (condition, transaction) => {
    try {
        if(transaction){
            return models.purchase_taka_challan.destroy(condition,{ transaction})
        }else{
            return models.purchase_taka_challan.destroy(condition)
        }
    } catch (error) {
        throw error
    }
}

const getAllPurchaseTaka = async (query) => {
    try {
        return models.purchase_taka_challan.findAll(query)
    } catch (error) {
        throw error
    }
}

const countAllPurchaseTaka = async (query) => {
    try {
        return models.purchase_taka_challan.count(query)
    } catch (error) {
        throw error
    }
}

const getAllPurchaseTakaDetails = async (payload, transaction) => {
    try {
        return models.purchase_challan_detail.findAll(payload)
    } catch (error) {
        throw error
    }
}

const countAllPurchaseTakaDetails = async (payload, transaction) => {
    try {
        return models.purchase_challan_detail.count(payload)
    } catch (error) {
        throw error
    }
}

function areNumbersEqual(num1, num2, epsilon = 0.000001) {
    return Math.abs(num1 - num2) < epsilon;
  }

const validatepurchaseBillCalucation = async (value) => {
    try {
    let yarnOrder
    if(value.gray_order_id){
        yarnOrder = await models.gray_orders.findOne({
            where : {id : value.gray_order_id}
        })
    }
    let challan;
    if(value.taka_challan_id){
        challan = await models.purchase_taka_challan.findOne({
            where : {id : value.taka_challan_id}
        })
    }
    

    if(value.amount !== (challan.total_meter * value.rate)){
        throw new ApiError(400, 'quantity amount not match')
    }
    
    let qualityPlusFreight = value.amount;
    let discountAmountToless;
    
    discountAmountToless = (value.amount * value.discount_value)/100       
    let discount_amount = +(qualityPlusFreight - discountAmountToless).toFixed(2)
      if(!areNumbersEqual(discount_amount, value.discount_amount)){
          throw new ApiError(400, 'discount brokerage amount not match')
      }
    

    let afterDiscount =value.amount -discountAmountToless
    let SGST_amount = (afterDiscount * value.SGST_value)/100 
    let CGST_amount = (afterDiscount * value.CGST_value)/100
    let IGST_amount = (afterDiscount * value.IGST_value)/100

    if(parseFloat(SGST_amount.toFixed(2)) !== value.SGST_amount){
        throw new ApiError(400, 'SGST amount not match')
    }
    if(parseFloat(CGST_amount.toFixed(2)) !== value.CGST_amount){
        throw new ApiError(400, 'CGST amount not match')
    }
    if(parseFloat(IGST_amount.toFixed(2)) !== value.IGST_amount){
        throw new ApiError(400, 'IGST amount not match')
    }

    let beforeTCS = afterDiscount + SGST_amount + CGST_amount + IGST_amount
    let TCS_Amount = (beforeTCS * value.TCS_value)/100
    if(!areNumbersEqual(TCS_Amount.toFixed(1), value.TCS_amount.toFixed(1))){
        throw new ApiError(400, 'TCS amount not match')
    }

    let net_amount = beforeTCS + TCS_Amount

    const originalNumber = net_amount;
    const roundedNumber = Math.round(originalNumber);
    const roundoffValue = (roundedNumber - originalNumber).toFixed(2);
    if(roundedNumber !== value.net_amount){
        throw new ApiError(400, 'net amount not match')
    }

    let TDS_amount = (afterDiscount * value.TDS_value)/100

    let afterTDS = +Math.abs(value.net_amount - TDS_amount).toFixed(0)

    if(afterTDS !== value.after_TDS_amount){
        throw new ApiError(400, 'after TDS amount not match')
    }

    return true
    } catch (error) {
        throw error
    }
}

const findOnePurchaseTakaBill = async (query) => {
    try {
        return models.purchase_taka_bills.findOne(query)
    } catch (error) {
        throw error
    }
}

const createPurchaseTakaBill = async (value, transaction) => {
    try {
        if(transaction){
            return await models.purchase_taka_bills.create(value, {transaction})
        }else{
            return await models.purchase_taka_bills.create(value)
        }
    } catch (error) {
        console.log(error)
        throw error
    }
}

const updatePurchaseTakaBill = async (value, query, transaction) => {
    try {
        let res = null
        if(transaction){
            res= await models.purchase_taka_bills.update(value, query, {transaction})
        }else{
            res= await models.purchase_taka_bills.update(value, query)
        }
        return await models.purchase_taka_bills.findOne(query)
    } catch (error) {
        console.log(error)
        throw error
    }
}

const findAllPurchaseTakaBill = async (query) => {
    try {
        return await models.purchase_taka_bills.findAll(query)
    } catch (error) {
        throw error
    }
}

const countPurchaseTakaBill = async (query) => {
    try {
        return await models.purchase_taka_bills.count(query)
    } catch (error) {
        throw error
    }
}

const checkUniqueTakaExistOrNot = async ({ company_id, taka_no }) => {
    if (await models.job_challan_detail.findOne({ where: { company_id, taka_no } })) {
        throw new ApiError(400, "Taka number already exists")
    }


    if(await models.purchase_challan_detail.findOne({ where: { company_id, taka_no } })){
        throw new ApiError(400, "Taka number already exists")
    }

    if(await models.inhouse_production.findOne({ where: { company_id, taka_no } })){
        throw new ApiError(400, "Taka number already exists")
    }

    if(await models.opening_production.findOne({where : {taka_no, company_id}})){
        throw new ApiError(400, "Taka number already exists")
    }
}

function getRandomTaka(fromTaka, toTaka) {
    // Convert inputs to numbers to ensure proper arithmetic
    const from = Number(fromTaka);
    const to = Number(toTaka);
  
    if (from > to) {
      throw new Error("fromTaka should be less than or equal to toTaka");
    }
  
    // Generate a random number between from and to (inclusive)
    return Math.floor(Math.random() * (to - from + 1)) + from;
  }

module.exports = {
    createPurchaseTaka,
    updatePurchaseTaka,
    createPurchaseTakaDetails,
    deletePurchaseTakaDetails,
    findOnePurchaseTaka,
    deletePurchaseTaka,
    getAllPurchaseTaka,
    countAllPurchaseTaka,
    getAllPurchaseTakaDetails,
    countAllPurchaseTakaDetails,
    validatepurchaseBillCalucation,
    findOnePurchaseTakaBill,
    createPurchaseTakaBill,
    updatePurchaseTakaBill,
    findAllPurchaseTakaBill,
    countPurchaseTakaBill,
    checkUniqueTakaExistOrNot,
    getRandomTaka
}