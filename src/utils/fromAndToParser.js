const { Op } = require("sequelize");
const moment = require("moment");

const createDateRange = (from, to) => {

    const today = new Date().toISOString().split('T')[0]

    from = from || today
    to = to || today

    // Adjust 'from' to the previous day's start (29th November 00:00:00)
    const from1 = moment(from).subtract(1, 'day').endOf('day').toDate();
    
    // Adjust 'to' to the day after 'to' (1st December 23:59:59)
    const to1 = moment(to).add(1, 'day').startOf('day').toDate();

    return {
        [Op.between]: [from1, to1],
    };

};

module.exports = {
    createDateRange
}