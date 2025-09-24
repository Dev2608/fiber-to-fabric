const models = require('../../models')
const ApiError = require('../../utils/apiError')


const createYarnSale = async (payload, transaction) => {
    try {
      if (transaction) {
        return models.yarn_sales.create(payload, { transaction });
      } else {
        return models.yarn_sales.create(payload);
      }
    } catch (error) {
      throw error;
    }
  };
  
  const updateYarnSale = async (payload, condition, transaction) => {
    try {
        let res = null
      if (transaction) {
        res = await models.yarn_sales.update(payload, condition, { transaction });
      } else {
        res = await models.yarn_sales.update(payload, condition);
      }

      return await models.yarn_sales.findOne(condition);
    } catch (error) {
      throw error;
    }
  };
  
  const getYarnSaleList = async (query) => {
    try {
      return models.yarn_sales.findAll(query);
    } catch (error) {
      throw error;
    }
  };
  
  const countYarnSales = async (query) => {
    try {
      return models.yarn_sales.count(query);
    } catch (error) {
      throw error;
    }
  };
  
  const getYarnSaleById = async (condition, transaction) => {
    try {
      if (transaction) {
        return models.yarn_sales.findOne(condition, { transaction });
      } else {
        return models.yarn_sales.findOne(condition);
      }
    } catch (error) {
      throw error;
    }
  };

  const deleteYarnSale = async (condition, transaction) => {
    try {
      if (transaction) {
        return await models.yarn_sales.destroy(condition, { transaction });
      } else {
        return await models.yarn_sales.destroy(condition);
      }
    } catch (error) {
      throw error;
    }
  };

const createBeamSale = async (payload, transaction) => {
  try {
    if (transaction) {
      return models.beam_sales.create(payload, { transaction });
    } else {
      return models.beam_sales.create(payload);
    }
  } catch (error) {
    throw error;
  }
};

const updateBeamSale = async (payload, condition, transaction) => {
  try {
    if (transaction) {
      return await models.beam_sales.update(payload, condition, { transaction });
    } else {
      return await models.beam_sales.update(payload, condition);
    }
  } catch (error) {
    throw error;
  }
};

const getBeamSaleList = async (query) => {
  try {
    return models.beam_sales.findAll(query);
  } catch (error) {
    throw error;
  }
};

const countBeamSales = async (query) => {
  try {
    return models.beam_sales.count(query);
  } catch (error) {
    throw error;
  }
};

const getBeamSaleById = async (condition, transaction) => {
  try {
    if (transaction) {
      return models.beam_sales.findOne(condition, { transaction });
    } else {
      return models.beam_sales.findOne(condition);
    }
  } catch (error) {
    throw error;
  }
};

const createJobWork = async (payload, transaction) => {
  try {
    if (transaction) {
      return models.job_works.create(payload, { transaction });
    } else {
      return models.job_works.create(payload);
    }
  } catch (error) {
    throw error;
  }
};

const updateJobWork = async (payload, condition, transaction) => {
  try {
    if (transaction) {
      return await models.job_works.update(payload, condition, { transaction });
    } else {
      return await models.job_works.update(payload, condition);
    }
  } catch (error) {
    throw error;
  }
};

const getJobWorkList = async (query) => {
  try {
    return models.job_works.findAll(query);
  } catch (error) {
    throw error;
  }
};

const countJobWorks = async (query) => {
  try {
    return models.job_works.count(query);
  } catch (error) {
    throw error;
  }
};

const getJobWorkById = async (condition, transaction) => {
  try {
    if (transaction) {
      return models.job_works.findOne(condition, { transaction });
    } else {
      return models.job_works.findOne(condition);
    }
  } catch (error) {
    throw error;
  }
};

const deleteJobWork = async (condition, transaction) => {
  try {
    if (transaction) {
      return await models.job_works.destroy(condition, { transaction });
    } else {
      return await models.job_works.destroy(condition);
    }
  } catch (error) {
    throw error;
  }
};

function areNumbersEqual(num1, num2, epsilon = 0.000001) {
    return Math.abs(num1 - num2) < epsilon;
  }

const validateYarnSaleBillCalucation = async (value) => {
    try {
    let yarnSale
    if(value.yarn_sale_id){
        yarnSale = await models.yarn_sales.findOne({
            where : {id : value.yarn_sale_id}
        })
    }
    

    if(value.amount !== (yarnSale.kg * value.rate)){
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

    let net_amount = afterDiscount + SGST_amount + CGST_amount + IGST_amount

    const originalNumber = net_amount;
    const roundedNumber = Math.round(originalNumber);
    const roundoffValue = (roundedNumber - originalNumber).toFixed(2);
    if(roundedNumber !== value.net_amount){
        throw new ApiError(400, 'net amount not match')
    }
   
    let calulatedNetRate = +(value.net_amount/yarnSale.kg).toFixed(2)

    if(!areNumbersEqual(calulatedNetRate, value.net_rate)){
        throw new ApiError(400, 'net rate not match')
    }
    return true
    } catch (error) {
        throw error
    }
}

const findOneYarnSaleBill = async (query) => {
    try {
      return models.yarn_sale_bills.findOne(query);
    } catch (error) {
      throw error;
    }
  };

const createYarnSaleBill = async (data, transaction) => {
    try {
       if (transaction) {
        return await models.yarn_sale_bills.create(data, { transaction });
      } else {
        return await models.yarn_sale_bills.create(data);
      }
    } catch (error) {
      throw error;
    }
  };

  const updateYarnSaleBill = async (data, condition, transaction) => {
    try {
        let res = null
      if (transaction) {
        res = await models.yarn_sale_bills.update(data, condition, {
          transaction,
        });
      } else {
        res =  await models.yarn_sale_bills.update(data, condition);
      }

      return await models.yarn_sale_bills.findOne({ condition });
    } catch (error) {
      throw error;
    }
  };

  const findAllYarnSaleBill = async (query) => {
    try {
      return models.yarn_sale_bills.findAll(query);
    } catch (error) {
      throw error;
    }
  };

  const countYarnSaleBill = async (query) => {
    try {
      return models.yarn_sale_bills.count(query);
    } catch (error) {
      throw error;
    }
  };

  const validateJobWorkBillCalucation = async (value) => {
    try {
    let jobWork
    if(value.job_work_id){
        jobWork = await models.job_works.findOne({
            where : {id : value.job_work_id}
        })
    }
    

    if(value.amount !== (jobWork.kg * value.rate)){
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

    let net_amount = afterDiscount + SGST_amount + CGST_amount + IGST_amount

    const originalNumber = net_amount;
    const roundedNumber = Math.round(originalNumber);
    const roundoffValue = (roundedNumber - originalNumber).toFixed(2);
    if(roundedNumber !== value.net_amount){
        throw new ApiError(400, 'net amount not match')
    }
   
    let calulatedNetRate = +(value.net_amount/jobWork.kg).toFixed(2)

    if(!areNumbersEqual(calulatedNetRate, value.net_rate)){
        throw new ApiError(400, 'net rate not match')
    }
    return true
    } catch (error) {
        throw error
    }
}

const findOneJobWorkBill = async (query) => {
    try {
      return models.job_work_bills.findOne(query);
    } catch (error) {
      throw error;
    }
  };

const createJobWorkBill = async (data, transaction) => {
    try {
       if (transaction) {
        return await models.job_work_bills.create(data, { transaction });
      } else {
        return await models.job_work_bills.create(data);
      }
    } catch (error) {
      throw error;
    }
  };

  const updateJobWorkBill = async (data, condition, transaction) => {
    try {
        let res = null
      if (transaction) {
        res = await models.job_work_bills.update(data, condition, {
          transaction,
        });
      } else {
        res =  await models.job_work_bills.update(data, condition);
      }

      return await models.job_work_bills.findOne({ condition });
    } catch (error) {
      throw error;
    }
  };

  const findAllJobWorkBill = async (query) => {
    try {
      return models.job_work_bills.findAll(query);
    } catch (error) {
      throw error;
    }
  };

  const countJobWorkBill = async (query) => {
    try {
      return models.job_work_bills.count(query);
    } catch (error) {
      throw error;
    }
  };

  const createBeamSaleWarpDetail = async (data, transaction) => {
    try {
      if (transaction) {
        return await models.beam_sales_denier_detail.bulkCreate(data, { transaction });
      } else {
        return await models.beam_sales_denier_detail.bulkCreate(data);
      }
    } catch (error) {
      throw error;
    }
  };

  const createBeamSaleDetail = async (data, transaction) => {
    try {
      if (transaction) {
        return await models.beam_sales_detail.bulkCreate(data, { transaction });
      } else {
        return await models.beam_sales_detail.bulkCreate(data);
      }
    } catch (error) {
      throw error;
    }
  };

const deleteBeamSaleWarpDetail = async (query, transaction) => {
    try {
        let res = null
        if(transaction){
            res = await models.beam_sales_denier_detail.destroy(query, { transaction })
        }else{
            res = await models.beam_sales_denier_detail.destroy(query)
        }
        return res
    } catch (error) {
        throw error
    }
}

const deleteBeamSaleDetail = async (query, transaction) => {
    try {
        let res = null
        if(transaction){
            res = await models.beam_sales_detail.destroy(query, { transaction })
        }else{
            res = await models.beam_sales_detail.destroy(query)
        }
        return res
    } catch (error) {
        throw error
    }
}

const validateJobGraySaleBillCalucation = async (value) => {
  try {
  
  if(value.amount !== (value.total_meter * value.rate)){
      throw new ApiError(400, 'amount not match')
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

  let net_amount = afterDiscount + SGST_amount + CGST_amount + IGST_amount

  const originalNumber = net_amount;
  const roundedNumber = Math.round(originalNumber);
  const roundoffValue = (roundedNumber - originalNumber).toFixed(2);
  if(roundedNumber !== value.net_amount){
      throw new ApiError(400, 'net amount not match')
  }
  return true
  } catch (error) {
      throw error
  }
}
  
  module.exports = {
    createYarnSale,
    updateYarnSale,
    getYarnSaleList,
    countYarnSales,
    getYarnSaleById,
    createBeamSale,
    updateBeamSale,
    getBeamSaleList,
    countBeamSales,
    getBeamSaleById,
    createJobWork,
    updateJobWork,
    getJobWorkList,
    countJobWorks,
    getJobWorkById,
    deleteYarnSale,
    deleteJobWork,
    validateYarnSaleBillCalucation,
    findOneYarnSaleBill,
    createYarnSaleBill,
    updateYarnSaleBill,
    findAllYarnSaleBill,
    countYarnSaleBill,
    findOneJobWorkBill,
    createJobWorkBill,
    updateJobWorkBill,
    findAllJobWorkBill,
    countJobWorkBill,
    validateJobWorkBillCalucation,
    createBeamSaleDetail,
    createBeamSaleWarpDetail,
    deleteBeamSaleDetail,
    deleteBeamSaleWarpDetail,
    validateJobGraySaleBillCalucation
  };
  