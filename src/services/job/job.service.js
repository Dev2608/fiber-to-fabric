const models = require('../../models')
const ApiError = require('../../utils/apiError')

const createJobBeamReceive = async (payload, transaction) => {
    try {
        if(transaction){
            return models.job_beam_receive.create(payload,{transaction})
        }else{
            return models.job_beam_receive.create(payload)
        }
    } catch (error) {
        throw error
    }
}

const updateJobBeamReceive = async (payload, condition, transaction) => {
    try {
        if(transaction){
            return await models.job_beam_receive.update(payload, condition, { transaction })
        }else{
            return await models.job_beam_receive.update(payload, condition)
        }
    } catch (error) {
        throw error
    }
}

const getJobBeamReceiveList = async (query) => {
    try {
        return models.job_beam_receive.findAll(query)
    } catch (error) {
        throw error
    }
}

const countJobBeamReceive = async (query) => {
    try {
        return models.job_beam_receive.count(query)
    } catch (error) {
        throw error
    }
}

const getJobBeamReceiveById = async (condition, transaction) => {
    try {
        return models.job_beam_receive.findOne(condition)
    } catch (error) {
        throw error
    }
}

const getJobBeamReceiveDetailsCount = async (condition, transaction) => {
    try {
        return await models.job_beam_receive_details.count(condition)
    } catch (error) {
        throw error
    }
}


const createJobBeamReceiveDetails = async (payload, transaction) => {
    try {
        if(transaction){
            return models.job_beam_receive_details.create(payload,{transaction})
        }else{
            return models.job_beam_receive_details.create(payload)
        }
    } catch (error) {
        throw error
    }
}

const deleteJobBeamReceiveDetails = async (condition, transaction) => {
    try {
        if(transaction){
            return models.job_beam_receive_details.destroy(condition,{ transaction})
        }else{
            return models.job_beam_receive_details.destroy(condition)
        }
    } catch (error) {
        throw error
    }
}


const createJobYarnSent = async (payload, transaction) => {
    try {
        if(transaction){
            return models.job_yarn_sent.create(payload,{transaction})
        }else{
            return models.job_yarn_sent.create(payload)
        }
    } catch (error) {
        throw error
    }
}

const updateJobYarnSent = async (payload, condition, transaction) => {
    try {
        if(transaction){
            return await models.job_yarn_sent.update(payload, condition, { transaction })
        }else{
            return await models.job_yarn_sent.update(payload, condition)
        }
    } catch (error) {
        throw error
    }
}

const createJobYarnSentDetails  = async (payload, transaction) => {
    try {
        if(transaction){
            return models.job_yarn_sent_details.create(payload,{transaction})
        }else{
            return models.job_yarn_sent_details.create(payload)
        }
    } catch (error) {
        throw error
    }
}

const deleteJobYarnSentDetails = async (condition, transaction) => {
    try {
        if(transaction){
            return models.job_yarn_sent_details.destroy(condition,{ transaction})
        }else{
            return models.job_yarn_sent_details.destroy(condition)
        }
    } catch (error) {
        throw error
    }
}

const findOneJobYarnSent = async (condition, transaction) => {
    try {
        return models.job_yarn_sent.findOne(condition)
    } catch (error) {
        throw error
    }
}

const deleteJobYarnSent = async (condition, transaction) => {
    try {
        if(transaction){
            return models.job_yarn_sent.destroy(condition,{ transaction})
        }else{
            return models.job_yarn_sent.destroy(condition)
        }
    } catch (error) {
        throw error
    }
}

const getAllJobYarnSent = async (condition, transaction) => {
    try {
        return models.job_yarn_sent.findAll(condition)
    } catch (error) {
        throw error
    }
}

const countAllJobYarnSent = async (condition, transaction) => {
    try {
        return models.job_yarn_sent.count(condition)
    } catch (error) {
        throw error
    }
}

const createJobYarnStockReport = async (payload, transaction) => {
    try {
        if(transaction){
            return models.job_yarn_stock_report.create(payload,{transaction})
        }else{
            return models.job_yarn_stock_report.create(payload)
        }
    } catch (error) {
        throw error
    }
}

const findAllJobYarnStockReport = async (condition, transaction) => {
    try {
        return models.job_yarn_stock_report.findAll(condition)
    } catch (error) {
        throw error
    }
}

const countAllJobYarnStockReport = async (condition, transaction) => {
    try {
        return models.job_yarn_stock_report.count(condition)
    } catch (error) {
        throw error
    }
}

const createJobTaka = async (payload, transaction) => {
    try {
        if(transaction){
            return models.job_taka_challan.create(payload,{transaction})
        }else{
            return models.job_taka_challan.create(payload)
        }
    } catch (error) {
        throw error
    }
}

const updateJobTaka = async (payload, condition, transaction) => {
    try {
        if(transaction){
            return await models.job_taka_challan.update(payload, condition, { transaction })
        }else{
            return await models.job_taka_challan.update(payload, condition)
        }
    } catch (error) {
        throw error
    }
}

const createJobTakaDetails = async (payload, transaction) => {
    try {
        if(transaction){
            return models.job_challan_detail.bulkCreate(payload,{transaction})
        }else{
            return models.job_challan_detail.bulkCreate(payload)
        }
    } catch (error) {
        throw error
    }
}

const deleteJobTakaDetails = async (condition, transaction) => {
    try {
        if(transaction){
            return models.job_challan_detail.destroy(condition,{ transaction})
        }else{
            return models.job_challan_detail.destroy(condition)
        }
    } catch (error) {
        throw error
    }
}

const findOneJobTaka = async (query) => {
    try {
        return models.job_taka_challan.findOne(query)
    } catch (error) {
        throw error
    }
}

const deleteJobTaka = async (condition, transaction) => {
    try {
        if(transaction){
            return models.job_taka_challan.destroy(condition,{ transaction})
        }else{
            return models.job_taka_challan.destroy(condition)
        }
    } catch (error) {
        throw error
    }
}

const getAllJobTaka = async (query) => {
    try {
        return models.job_taka_challan.findAll(query)
    } catch (error) {
        throw error
    }
}

const countAllJobTaka = async (query) => {
    try {
        return models.job_taka_challan.count(query)
    } catch (error) {
        throw error
    }
}

const getAllJobTakaDetails = async (payload, transaction) => {
    try {
        return models.job_challan_detail.findAll(payload)
    } catch (error) {
        throw error
    }
}

const countAllJobTakaDetails = async (payload, transaction) => {
    try {
        return models.job_challan_detail.count(payload)
    } catch (error) {
        throw error
    }
}

function areNumbersEqual(num1, num2, epsilon = 0.000001) {
    return Math.abs(num1 - num2) < epsilon;
  }

const validatejobBillCalucation = async (value) => {
    try {
    let yarnOrder
    if(value.gray_order_id){
        yarnOrder = await models.gray_orders.findOne({
            where : {id : value.gray_order_id}
        })
    }
    let challan;
    if(value.taka_challan_id){
        challan = await models.job_taka_challan.findOne({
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

const findOneJobTakaBill = async (query) => {
    try {
        return models.job_taka_bills.findOne(query)
    } catch (error) {
        throw error
    }
}

const createJobTakaBill = async (value, transaction) => {
    try {
        if(transaction){
            return await models.job_taka_bills.create(value, {transaction})
        }else{
            return await models.job_taka_bills.create(value)
        }
    } catch (error) {
        console.log(error)
        throw error
    }
}

const updateJobTakaBill = async (value, query, transaction) => {
    try {
        let res = null
        if(transaction){
            res= await models.job_taka_bills.update(value, query, {transaction})
        }else{
            res= await models.job_taka_bills.update(value, query)
        }
        return await models.job_taka_bills.findOne(query)
    } catch (error) {
        console.log(error)
        throw error
    }
}

const findAllJobTakaBill = async (query) => {
    try {
        return await models.job_taka_bills.findAll(query)
    } catch (error) {
        throw error
    }
}

const countJobTakaBill = async (query) => {
    try {
        return await models.job_taka_bills.count(query)
    } catch (error) {
        throw error
    }
}  

module.exports = {
    createJobBeamReceive, 
    updateJobBeamReceive,
    getJobBeamReceiveList,
    getJobBeamReceiveById,
    countJobBeamReceive,
    getJobBeamReceiveDetailsCount,
    createJobBeamReceiveDetails,
    deleteJobBeamReceiveDetails,
    createJobYarnSent,
    updateJobYarnSent,
    createJobYarnSentDetails,
    deleteJobYarnSentDetails,
    findOneJobYarnSent,
    deleteJobYarnSent,
    getAllJobYarnSent, 
    countAllJobYarnSent,
    createJobYarnStockReport,
    findAllJobYarnStockReport,
    countAllJobYarnStockReport,
    createJobTaka,
    updateJobTaka,
    createJobTakaDetails,
    deleteJobTakaDetails,
    findOneJobTaka,
    deleteJobTaka,
    getAllJobTaka,
    countAllJobTaka,
    getAllJobTakaDetails,
    countAllJobTakaDetails,
    validatejobBillCalucation,
    findOneJobTakaBill,
    createJobTakaBill,
    updateJobTakaBill,
    findAllJobTakaBill,
    countJobTakaBill
}