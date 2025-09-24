const cron = require("node-cron");
const { Op } = require("sequelize");
const models = require("../models");


const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']

cron.schedule('0 0 * * *', async () => {
  try {
    const currentDayIndex = new Date().getDay();

const dayField = days[currentDayIndex];
     const tasks = await models.task_assignments.findAll({
        where : {
          [Op.or]: [
            { is_every_day_task: true },
            { [dayField]: true }
          ]
        }
    })

    console.log(tasks);

    for (let index = 0; index < tasks.length; index++) {
        const task = tasks[index];
        await models.task_assignments_log.create({ task_id : task.id , status : 'pending'})
    }
  } catch (error) {
    console.log(error)
  }   
});


cron.schedule('0 0 * * *', async () => {
  try {
    const currentDayIndex = new Date().getDay();

const dayField = days[currentDayIndex];
     const tasks = await models.wastage_report_tasks.findAll({
        where : {
          [Op.or]: [
            { is_every_day_task: true },
            { [dayField]: true }
          ]
        }
    })

    console.log(tasks);

    for (let index = 0; index < tasks.length; index++) {
        const task = tasks[index];
        await models.wastage_task_log.create({ task_id : task.id , status : 'pending'})
    }
  } catch (error) {
    console.log(error)
  }   
});