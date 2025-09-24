const models = require('../models')
const catchAsync = require('../utils/catchAsync')
const pagination = require('../utils/pagination')

const createCompany = async (payload, transaction)=>{
    try {
        if(transaction){
            return models.companies.create(payload,{transaction})
        }
        console.log(payload)
        return models.companies.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const updateCompany = async (payload, condition , transaction)=>{
    let res = null
    try {
        if(transaction){
            res = await models.companies.update(payload , condition, {transaction} )
        }else{
            res = await models.companies.update(payload , condition)
        }
        return await models.companies.findOne(payload , condition)
    } catch (error) {
        console.log('error ocure in update user',error)
        throw error
    }
}

const findOneCompany = async (query)=>{
  try {
    return await models.companies.findOne(query);
  } catch (error) {
    console.log('error ocure in findOneUser',error)
    throw error
  }
}

const getAllCompany = async (condition, {page, pageSize}) => {
    try {
        const query = pagination(condition, {page, pageSize})
        const rows = await models.companies.findAll(query)
        const count = await models.companies.count(condition)
        return {rows , count}
    } catch (error) {
        throw error
    }
};

const createCompanyPartner = async (payload, transaction) => {
    try {
        if(transaction){
            return models.company_partners.create(payload,{transaction})
        }
        return models.company_partners.create(payload)
    } catch (error) {
        throw error
    }
};

const findAllCompanyPartner = async (condition, {page, pageSize}) => {
    try {
        const query = pagination(condition, {page, pageSize})
        const rows = await models.company_partners.findAll(query)
        const count = await models.company_partners.count(condition)
        return {rows , count}
    } catch (error) {
        throw error
    }
};

const findOneCompanyPartner = async (condition) => {
    try {
        return await models.company_partners.findOne(condition)
    } catch (error) {
        throw error
    }
};

const updateCompanyPartner = async (payload, condition , transaction) => {
    try {
        let res;
        if(transaction){
          res = await models.company_partners.update(payload,condition,{transaction})
        }else{
            res = await models.company_partners.update(payload,condition)
        }
        return await models.company_partners.findOne(condition)
    } catch (error) {
        throw error
    }
};

const deleteCompanyPartner = async (condition) => {
    try {
        return await models.company_partners.destroy(condition)
    } catch (error) {
        throw error
    }
};

const createBankDetails = async (payload, transaction) => {
    try {
        if(transaction){
            return models.company_bank_details.create(payload,{transaction})
        }
        return models.company_bank_details.create(payload)
    } catch (error) {
        throw error
    }
}

const updateCompanyBankDetail = async (payload, condition , transaction) => {
    try {
        let res;
        if(transaction){
          res = await models.company_bank_details.update(payload,condition,{transaction})
        }else{
            res = await models.company_bank_details.update(payload,condition)
        }
        return await models.company_bank_details.findOne(condition)
    } catch (error) {
        throw error
    }
}

const deleteCompanyBankDetail = async (condition) => {
    try {
        return await models.company_bank_details.destroy(condition)
    } catch (error) {
        throw error
    }
}

const findOneCompanyBankDetail = async (condition) => {
    try {
        return await models.company_bank_details.findOne(condition)
    } catch (error) {
        throw error
    }
}

const findAllCompanyBankDetail = async (condition, {page, pageSize}) => {
    try {
        const query = pagination(condition, {page, pageSize})
        const rows = await models.company_bank_details.findAll(query)
        const count = await models.company_bank_details.count(condition)
        return {rows , count}
    } catch (error) {
        throw error
    }
}

const createCompanyType = async (payload, transaction) => {
    try {
        if(transaction){
            return models.company_types.bulkCreate(payload,{transaction})
        }
        return models.company_types.bulkCreate(payload)
    } catch (error) {
        throw error
    }
}

const deleteCompanyType = async (condition) => {
    try {
        return await models.company_types.destroy(condition)
    } catch (error) {
        throw error
    }
}

function calculateEMISchedule(pendingEMIs, loanAmount, emiRate, dueDate, totalEMIs) {
    const emiRateMonthly = emiRate / 12 / 100;
    const emiAmount = loanAmount * emiRateMonthly * Math.pow((1 + emiRateMonthly), totalEMIs) / (Math.pow((1 + emiRateMonthly), totalEMIs) - 1);
    let outstandingPrincipal = loanAmount;
    const emiSchedule = [];

    // Calculate the first EMI date based on pending EMIs
    const firstEmiDate = new Date(dueDate);
    firstEmiDate.setMonth(firstEmiDate.getMonth() - (totalEMIs - pendingEMIs));

    for (let i = 1; i <= totalEMIs; i++) {
        const emiDate = new Date(firstEmiDate);
        emiDate.setMonth(emiDate.getMonth() + i - 1);

        const interestAmount = outstandingPrincipal * emiRateMonthly;
        const principalAmount = emiAmount - interestAmount;
        outstandingPrincipal -= principalAmount;

        emiSchedule.push({
            pendingEMI: i,
            emiDate: emiDate.toDateString(),
            emiAmount: emiAmount.toFixed(2),
            interestAmount: interestAmount.toFixed(2),
            principalBalance: outstandingPrincipal.toFixed(2)
        });
    }

    return emiSchedule;
}

// const getPaymentStatementVoucherNo = async (company_id, is_credited = false) => {
//     try {
        
//         let result
//         if(is_credited){
//            result = await models.sequelize.query(`
//             SELECT voucher_no
//             FROM (
//                 SELECT pv.voucher_no, pv.createdAt FROM bill_payment_detail pv where pv.company_id = ${company_id} AND pv.voucher_no IS NOT NULL AND pv.is_credited = true
//             ) AS combined
//             ORDER BY createdAt DESC
//             LIMIT 1`, {
//             type: models.sequelize.QueryTypes.SELECT
//         })
//         }else{
//             result = await models.sequelize.query(`
//                 SELECT voucher_no
//                 FROM (
//                     SELECT pa.voucher_no, pa.createdAt FROM passbook_audit pa where pa.company_id = ${company_id}
//                     UNION ALL
//                     SELECT ca.voucher_no, ca.createdAt FROM cashbook_audit ca where ca.company_id = ${company_id}
//                     UNION ALL
//                     SELECT jv.voucher_no, jv.createdAt FROM journal_payment_voucher jv where jv.company_id = ${company_id}
//                     UNION ALL
//                     SELECT pv.voucher_no, pv.createdAt FROM bill_payment_detail pv where pv.company_id = ${company_id} AND pv.voucher_no IS NOT NULL
//                 ) AS combined
//                 ORDER BY createdAt DESC
//                 LIMIT 1`, {
//                 type: models.sequelize.QueryTypes.SELECT
//             });
//         }

//         let currentVoucher = result.length ? result[0]?.voucher_no : null

//         if (currentVoucher === null) {
//             return 'V-1'
//           }
        
//           const parts = currentVoucher.split('-');
//           const numberPart = parseInt(parts[1], 10); // Extract and convert the number part
//           const nextNumber = numberPart + 1;
        
//           return `V-${nextNumber}`;
//     } catch (error) {
//         throw error
//     }
// }

const getPaymentStatementVoucherNo = async (company_id, is_credited = false) => {
    try {
        
        let result
        if(is_credited){
           result = await models.company_voucher_numbers.findAll({
               where: {
                   company_id: company_id,
                   is_credited
               },
               order: [['createdAt', 'DESC']],
               limit: 1
           })
        }else{
            result = await models.company_voucher_numbers.findAll({
                where: {
                    company_id: company_id,
                    is_credited: false
                },
                order: [['createdAt', 'DESC']],
                limit: 1
            });
        }

        let currentVoucher = result.length ? result[0]?.voucher_no : null

        if (currentVoucher === null) {
            await models.company_voucher_numbers.create({company_id, voucher_no: 'V-1', is_credited})
            return 'V-1'
          }
        
          const parts = currentVoucher.split('-');
          const numberPart = parseInt(parts[1], 10); // Extract and convert the number part
          const nextNumber = numberPart + 1;
          
          await models.company_voucher_numbers.update({company_id, voucher_no: `V-${nextNumber}`, is_credited}, {
              where: {
                  company_id: company_id,
                  is_credited
              }
          })
          return `V-${nextNumber}`;
    } catch (error) {
        throw error
    }
}




module.exports = {
    findOneCompany,
    createCompany,
    updateCompany,
    getAllCompany,
    createCompanyPartner,
    findAllCompanyPartner,
    findOneCompanyPartner,
    updateCompanyPartner,
    deleteCompanyPartner,
    createBankDetails,
    findOneCompanyBankDetail,
    findAllCompanyBankDetail,
    updateCompanyBankDetail,
    deleteCompanyBankDetail,
    createCompanyType,
    deleteCompanyType,
    calculateEMISchedule,
    getPaymentStatementVoucherNo,
}