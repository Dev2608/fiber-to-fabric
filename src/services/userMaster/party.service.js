const models = require('../../models');
const pagination = require('../../utils/pagination');

const addPartyUser = async (payload, transaction) => {
    try {
        if(transaction){
            return await models.parties.create(payload , transaction)
        }else{
            return await models.parties.create(payload)
        }
    } catch (error) {
        throw error
    }
};

const updatePartyUser = async (payload, condition , transaction) => {
    try {
        let res;
        if(transaction){
           res = await models.parties.update(payload , condition, { transaction})
        }else{
            res = await models.parties.update(payload , condition)
        }
        return await models.parties.findOne(condition);
    } catch (error) {
        throw error
    }
};

const validateParty = async (party_id) => {
    try {
       const partyInformation = await models.sequelize.query(`
            SELECT COALESCE(SUM(total_amount), 0) as total_sum FROM (
                SELECT COALESCE(SUM(net_amount), 0) as total_amount FROM sale_bills sb 
                WHERE party_id = ${party_id} AND deletedAt IS NULL
                UNION ALL
                SELECT COALESCE(SUM(net_amount), 0) as total_amount FROM job_gray_sale_bill jgsb 
                WHERE party_id = ${party_id} AND deletedAt IS NULL
            ) as combined_sums;
        `, {
            type: models.sequelize.QueryTypes.SELECT
        }) ; 

        const receive_amount = await models.sequelize.query(`
            SELECT COALESCE(SUM(total_amount), 0) as total_amount 
            FROM bill_payment_detail 
            WHERE party_id = ${party_id} AND deletedAt IS NULL;
            `, {
            type: models.sequelize.QueryTypes.SELECT
            })
        return {
            "sale_amount": partyInformation[0]["total_sum"], 
            "receive_amount": receive_amount[0]["total_amount"]
        }
    } catch (error) {
        
    }
}

const getAllParties =  async (conditions , partiesCondition,{page , pageSize},order) => {
    try {
        const query = pagination(
          {
            where: conditions,
            order,
            include: [
              {
                model: models.parties,
                where: partiesCondition,
                required: true
              },
              {
                model : models.party_broker,
                as : "broker",
            }
              
            ],
            distinct: true
          },
          { page, pageSize }
        );
        
        let party_list = [] ; 
        const rows = await models.users.findAll(query) ; 
        
        for (let party of rows){
            let party_id = party.id ; 
            let party_information = await validateParty(party_id)
            let party_credit_limit = party?.party?.credit_limit; 
            let party_remaing_amount = +party_information?.sale_amount - +party_information?.receive_amount ; 
            let can_we_sale_to_party = false;  
            if (+party_credit_limit > party_remaing_amount){
                can_we_sale_to_party = true
            } else {
                can_we_sale_to_party = false ; 
            }

            party_list.push({
                ...party.get({ plain: true }), 
                sale_amount: party_information?.sale_amount, 
                receive_amount: party_information?.receive_amount, 
                can_we_sale_to_party
            })
        }
        const count = await models.users.count({where : conditions,include : [{model : models.parties, where : partiesCondition, required : true}]})
        return { rows : party_list, count }
    } catch (error) {
        throw error
    }
}
module.exports = {addPartyUser, updatePartyUser,getAllParties, validateParty}