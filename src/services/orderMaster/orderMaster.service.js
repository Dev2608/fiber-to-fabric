const models = require('../../models')
const pagination = require('../../utils/pagination')

const createYarnOrder = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.yarn_orders.create(payload,{transaction})
        }
        return models.yarn_orders.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const countYarnOrder = async (query)=>{
    try {
        return await models.yarn_orders.count(query)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}


const validateOrderDetails =  (data) => {
// Check if approx_amount is rate * quantity
if (data.rate !== null && data.quantity !== null && data.approx_amount !== null) {
    const calculatedAmount = data.rate * data.quantity;
    if (data.approx_amount !== calculatedAmount) {
        return false;
    }
}

// Check if pending_quantity is quantity - delivered_quantity
if (data.quantity !== null && data.delivered_quantity !== null && data.pending_quantity !== null) {
    const calculatedPendingQuantity = data.quantity - data.delivered_quantity;
    if (data.pending_quantity !== calculatedPendingQuantity) {
        return false;
    }
}

// Check if pending_cartoon is approx_cartoon - delivered_cartoon
if (data.approx_cartoon !== null && data.delivered_cartoon !== null && data.pending_cartoon !== null) {
    const calculatedPendingCartoon = data.approx_cartoon - data.delivered_cartoon;
    if (data.pending_cartoon !== calculatedPendingCartoon) {
        return false;
    }
}

// All validations passed
return true;
}


const updateYarnOrder = async (payload, condition, transaction)=>{
    let res = null
    try {
        if(transaction){
            res = await models.yarn_orders.update(payload, condition, {transaction})
        }else{
            res = await models.yarn_orders.update(payload, condition)
        }
        return await models.yarn_orders.findOne(condition)
    } catch (error) {
        console.log(error)
        throw error
    }
}

const findOneYarnOrder = async (condition) =>{
    try {
        return models.yarn_orders.findOne(condition)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const findAllYarnOrder = async (query) =>{
    try {
        return models.yarn_orders.findAll(query)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const countAllYarnOrder = async (query) =>{
    try {
        return models.yarn_orders.count(query)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const deleteYarnOrder = async (condition, transaction)=>{
    let res = await models.yarn_orders.findOne(condition)
    try {
        if(transaction){
             await models.yarn_orders.destroy(condition, {transaction})
        }else{
             await models.yarn_orders.destroy(condition)
        }
        return res
    }catch (error) {
        console.log(error)
        throw error
    }
}

// yarn order adavances
const createYarnOrderAdvance = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.yarn_order_advances.create(payload, {transaction})
        }
        return models.yarn_order_advances.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const findAllYarnOrderAdvances = async (condition, {page, pageSize})=>{
    try {
        const query = pagination(condition, {page, pageSize})
        const rows = await models.yarn_order_advances.findAll(query)
        const count = await models.yarn_order_advances.count(condition)
        return {rows , count}
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}



// size beam orders 

const countSizeBeamOrder = async (query)=>{
    try {
        return await models.size_beam_orders.count(query)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const createSizeBeamOrder = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.size_beam_orders.create(payload, {transaction})
        }
        return models.size_beam_orders.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const updateSizeBeamOrder = async (payload, condition, transaction)=>{
    let res = null
    try {
        if(transaction){
            res = await models.size_beam_orders.update(payload, condition, {transaction})
        }else{
            res = await models.size_beam_orders.update(payload, condition)
        }
        return await models.size_beam_orders.findOne(condition)
    } catch (error) {
        console.log(error)
        throw error
    }
}

const findOneSizeBeamOrder = async (condition) =>{
    try {
        return models.size_beam_orders.findOne(condition)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}


// size beam order details 
const createSizeBeamOrderDetails = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.size_beam_order_details.create(payload, {transaction})
        }
        return models.size_beam_order_details.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const deleteSizeBeamOrderDetails = async (condition, transaction)=>{
    let res = await models.size_beam_order_details.findOne(condition)
    try {
        if(transaction){
             await models.size_beam_order_details.destroy(condition, {transaction})
        }else{
             await models.size_beam_order_details.destroy(condition)
        }
        return res
    }catch (error) {
        console.log(error)
        throw error
    }
}

const deleteSizeBeamOrder = async (condition, transaction)=>{
    let res = await models.size_beam_orders.findOne(condition)
    try {
        if(transaction){
             await models.size_beam_orders.destroy(condition, {transaction})
        }else{
             await models.size_beam_orders.destroy(condition)
        }
        return res
    }catch (error) {
        console.log(error)
        throw error
    }
}

const getSizeBeamOrderList = async (query)=>{
    try {
        return await models.size_beam_orders.findAll(query)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const findOneGrayOrder = async (condition) =>{
    try {
        return models.gray_orders.findOne(condition)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const createGrayOrder = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.gray_orders.create(payload, {transaction})
        }
        return models.gray_orders.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const updateGrayOrder = async (payload, condition, transaction)=>{
    let res = null
    try {
        if(transaction){
            res = await models.gray_orders.update(payload, condition, {transaction})
        }else{
            res = await models.gray_orders.update(payload, condition)
        }
        return await models.gray_orders.findOne(condition)
    } catch (error) {
        console.log(error)
        throw error
    }
}

const deleteGrayOrder = async (condition, transaction)=>{
    let res = await models.gray_orders.findOne(condition)
    try {
        if(transaction){
             await models.gray_orders.destroy(condition, {transaction})
        }else{
             await models.gray_orders.destroy(condition)
        }
        return res
    }catch (error) {
        console.log(error)
        throw error
    }
}

const findAllGrayOrder = async (query)=>{
    try {
        return await models.gray_orders.findAll(query)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const countAllGrayOrder = async (query)=>{
    try {
        return await models.gray_orders.count(query)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const createReciveSizeBeamOrder = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.receive_size_beam.create(payload, {transaction})
        }
        return models.receive_size_beam.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}


const createReciveSizeBeamDetails = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.recieve_size_beam_details.create(payload, {transaction})
        }
        return models.recieve_size_beam_details.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const getReciveSizeBeamDetails = async (condition, transaction)=>{
    try {
        if(transaction){
            return models.recieve_size_beam_details.findAll(condition, {transaction})
        }
        return models.recieve_size_beam_details.findAll(condition)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const updateReciveSizeBeamOrder = async (payload, condition, transaction)=>{
    let res = null
    try {
        if(transaction){
            res = await models.receive_size_beam.update(payload, condition, {transaction})
        }else{
            res = await models.receive_size_beam.update(payload, condition)
        }
        return await models.receive_size_beam.findOne(condition)
    } catch (error) {
        console.log(error)
        throw error
    }
}

const deleteReciveSizeBeamOrder = async (condition, transaction)=>{
    let res = await models.receive_size_beam.findOne(condition)
    try {
        if(transaction){
             await models.receive_size_beam.destroy(condition, {transaction})
        }else{
             await models.receive_size_beam.destroy(condition)
        }
        return res
    }catch (error) {
        console.log(error)
        throw error
    }
}

const deleteReciveSizeBeamDetails = async (condition, transaction)=>{
    let res = await models.recieve_size_beam_details.findOne(condition)
    try {
        if(transaction){
             await models.recieve_size_beam_details.destroy(condition, {transaction})
        }else{
             await models.recieve_size_beam_details.destroy(condition)
        }
        return res
    }catch (error) {
        console.log(error)
        throw error
    }
}

const getOneReciveSizeBeamOrder = async (condition)=>{
    try {
        return await models.receive_size_beam.findOne(condition)
    } catch (error) {
        throw error
    }
}

const getReciveSizeBeamOrderList = async (query)=>{
    try {
        return await models.receive_size_beam.findAll(query)
    } catch (error) {
        throw error
    }
}

const countReciveSizeBeamOrder = async (query)=>{
    try {
        return await models.receive_size_beam.count(query)
    } catch (error) {
        throw error
    }
}

const checkReciveSizeBeamBillData = async (data)=>{
    const {
        receive_size_beam_id,
        total_kg,
        rate,
        amount,
        discount_value,
        discount_amount,
        freight_value,
        freight_amount,
        SGST_value,
        SGST_amount,
        IGST_value,
        IGST_amount,
        CGST_value,
        CGST_amount,
        net_amount,
        round_off
      } = data;

    const recive_size_beam = await models.receive_size_beam.findOne({
        where: {
            id: receive_size_beam_id
        }
    })

    if(!recive_size_beam){
        throw new Error("Invalid Receive Size Beam Id")
    }
    
    const totalKg = await models.recieve_size_beam_details.sum('net_weight', {
        where: {
            receive_size_beam_id
        }
    })

    if(totalKg !== total_kg){
        throw new Error("Invalid Total Kg")
    }
    
    let rateAmount = (rate * total_kg)
    if(rateAmount !== amount){
        throw new Error("Invalid Amount value")
    }
     const discount_amount_data = amount - ((amount * discount_value)/100)
    if(discount_amount_data !== discount_amount){
        throw new Error("Invalid Discount Amount")
    }

    if((freight_value + discount_amount) !== freight_amount){
        throw new Error("Invalid Freight Amount")
    }

    if(((freight_amount  * SGST_value)/100) !== SGST_amount){
        throw new Error("Invalid SGST Amount")
    }
    
    const freight_amount_iGST = ((freight_amount  * IGST_value)/100).toFixed(2)
    if(+freight_amount_iGST !== IGST_amount){
        throw new Error("Invalid IGST Amount")
    }

    if(((freight_amount  * CGST_value)/100) !== CGST_amount){
        throw new Error("Invalid CGST Amount")
    }
     
    let netSum = (freight_amount + SGST_amount + IGST_amount + CGST_amount)
    const roundedSum = Math.round(netSum * 100) / 100; // Round the sum to two decimal places
    const roundOff = (roundedSum - netSum).toFixed(2); 
    if(Math.round(netSum - roundOff) !== net_amount){
        throw new Error("Invalid Net Amount")
    }

    return true
}

const createReciveSizeBeamBill = async (payload , {transaction})=>{
    try {
        if(transaction){
            return models.receive_size_beam_bill.create(payload, {transaction})
        }
        return models.receive_size_beam_bill.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const getReciveSizeBeamBillList = async (query)=>{
    try {
        return await models.receive_size_beam_bill.findAll(query)
    } catch (error) {
        throw error
    }
}

const getReciveSizeBeamBillListCount = async (query)=>{
    try {
        return await models.receive_size_beam_bill.count(query)
    } catch (error) {
        throw error
    }
}

module.exports = {
    createYarnOrder,
    countYarnOrder,
    validateOrderDetails,
    updateYarnOrder,
    findOneYarnOrder,
    findAllYarnOrder,
    countAllYarnOrder,
    deleteYarnOrder,
    createYarnOrderAdvance,
    findAllYarnOrderAdvances,
    countSizeBeamOrder,
    createSizeBeamOrder,
    createSizeBeamOrderDetails,
    updateSizeBeamOrder,
    findOneSizeBeamOrder,
    deleteSizeBeamOrderDetails,
    deleteSizeBeamOrder,
    getSizeBeamOrderList,
    findOneGrayOrder,
    createGrayOrder,
    updateGrayOrder,
    deleteGrayOrder,
    findAllGrayOrder,
    countAllGrayOrder,
    createReciveSizeBeamOrder,
    createReciveSizeBeamDetails,
    updateReciveSizeBeamOrder,
    deleteReciveSizeBeamDetails,
    deleteReciveSizeBeamOrder,
    getOneReciveSizeBeamOrder,
    getReciveSizeBeamOrderList,
    countReciveSizeBeamOrder,
    checkReciveSizeBeamBillData,
    createReciveSizeBeamBill,
    getReciveSizeBeamBillList,  
    getReciveSizeBeamBillListCount,
    getReciveSizeBeamDetails
}