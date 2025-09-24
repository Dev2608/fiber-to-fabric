const { Op } = require("sequelize");
const models = require("../../models");
const pagination = require("../../utils/pagination");
const addSupervisor = async (payload,transaction) => {
    try {
        if(transaction){
            return await models.supervisors.create(payload, {transaction}) 
        }
        return await models.supervisors.create(payload) 
    } catch (error) {
        throw error
    }
};

const addSupervisorCompany = async (payload) => {
    try {
        console.log(payload , 'payload')
        return await models.supervisor_companies.bulkCreate(payload) 
    } catch (error) {
        throw error
    }
};

const getAllSupervisors = async (condition, companyConditoin,{page , pageSize}, order) => {
    try {
        const conditions = {
            where : condition,
            order,
            include: [
                // {
                //     model: models.supervisor_companies,
                //     where: companyConditoin,    
                //     required: true
                // },
                {
                    model: models.supervisors,
                    required: true
                }]
        }

        const query = pagination(conditions, { page, pageSize })
        console.log(query, 'query')
        const rows = await models.users.findAll(query)
        console.log('doine...')
        const count = await models.users.count(conditions)
        return { rows, count }
    } catch (error) {
        throw error
    }
};

const updateSupervisor = async (payload , condition , transaction) => {
    try {
        let res;
        if(transaction){
            res = await models.supervisors.update(payload ,condition, { transaction })
        }
        res = await models.supervisors.update(payload ,condition)
        return await models.supervisors.findOne(condition)
    } catch (error) {
        throw error
    }
};

const deleteSupervisorCompany = async (condition, transaction) => {
    try {
        if(transaction){
            return await models.supervisor_companies.destory(condition, {transaction})
        }
        return await models.supervisor_companies.destroy(condition)
    } catch (error) {
        throw error
    }
};

module.exports = {
    addSupervisor,
    addSupervisorCompany,
    getAllSupervisors,
    updateSupervisor,
    deleteSupervisorCompany
}