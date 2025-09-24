const models = require('../../models');
const pagination = require('../../utils/pagination');
const getAllBrokers = async (conditions , {page , pageSize},order, party_id) => {
    try {
        const partyCondition = {}

        if(party_id){
            partyCondition.party_id = party_id
        }
        const query = pagination({where : conditions,order, include: [
            {
              model: models.party_broker,
              where : partyCondition,
              required: party_id ? true : false,
              as: 'broker',
              include: [
                {
                  model: models.users,
                  as: 'party'
                },
              ],
            },
          ]}, { page, pageSize })
        console.log(query)
        const rows = await models.users.findAll(query)
        const count = await models.users.count({where : conditions})
        return { rows, count }
    } catch (error) {
        throw error
    }
};

const addBrokerParty = async (payload,transaction) => {
    try {
        if(transaction){
            return await models.party_broker.bulkCreate(payload, {transaction})
        }else{
            return await models.party_broker.bulkCreate(payload)
        }
    } catch (error) {
        throw error
    }
};

const deleteBrokerParty = async (condition,transaction) => {
    try {
        if(transaction){
            return await models.party_broker.destroy(condition, {transaction})
        }else{
            return await models.party_broker.destroy(condition)
        }
    } catch (error) {
        throw error
    }
};
module.exports = { getAllBrokers, addBrokerParty, deleteBrokerParty}