const models = require("../../models")
const pagination = require("../../utils/pagination")
const createUserActivity = async (payload) => {
    try {
        return await models.user_activity.create(payload)
    } catch (error) {
        throw error
    }
}

const findAllUserActivity = async (condition, userCondition ,{page, pageSize},sort) => {
    try {
        const query = pagination({where : condition, order : sort , include : [{model : models.users, where : userCondition}]}, {page, pageSize})
        console.log(query, "users add 2?company_id=17")
        const rows = await models.user_activity.findAll(query)
        const count = await models.user_activity.count({where : condition,include : [{model : models.users, where : userCondition}]})
        return {rows , count}
    } catch (error) {
        throw error
    }
}

module.exports = {
    createUserActivity,
    findAllUserActivity
}