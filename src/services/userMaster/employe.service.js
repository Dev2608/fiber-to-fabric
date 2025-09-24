const models = require('../../models');
const pagination = require('../../utils/pagination');

const createEmploye = async (payload , transaction) => {
    try {
        if(transaction){
            return await models.employers.create(payload, {transaction})
        }
        return await models.employers.create(payload)
    } catch (error) {
        throw error
    }
};

const updateEmploye = async (payload, condition, transaction) => {
    try {
        let res;
        if(transaction){
           res = await models.employers.update(payload , condition, { transaction})
        }else{
            res = await models.employers.update(payload , condition)
        }
        return await models.employers.findOne(condition);
    } catch (error) {
        throw error
    }
};

const getAllEmployee = async (conditions,employeeCondition,campaignCondition , {page , pageSize},order, attendanceCondition) => {
    try {
        const query = {
            where: conditions,order, include: [
                {
                    model: models.employers, 
                    where : employeeCondition,
                    include: [{
                        model: models.companies,
                        where : campaignCondition 
                    },{ model : models.employee_types }]
                },
                {
                    model : models.user_attendances,
                    required : false,
                    where : attendanceCondition
                }
            ]
        }
        const paginatedQuery = pagination(query, { page, pageSize })
        const rows = await models.users.findAll(paginatedQuery)
        const count = await models.users.count(query)
        return { rows, count }
    } catch (error) {
        throw error
    }
};

const getEmployeeTypeList = async () => {
    try {
        return await models.employee_types.findAll()
    } catch (error) {
        throw error
    }
}

const createEmployeeType = async (payload) => {
    try {
        return await models.employee_types.create(payload)
    } catch (error) {
        throw error
    }
}

module.exports = {
    createEmploye, updateEmploye,getAllEmployee,getEmployeeTypeList,
    createEmployeeType
}