const { sequelize } = require('../models/index');
const cron = require('node-cron');
const models = require('../models');

cron.schedule('0 3 * * *', async () => {
    console.log('Running cron job to delete soft-deleted records older than 30 days');
  
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
    try {
      await sequelize.transaction(async (transaction) => {
        for (const model of models) {
          await model.destroy({
            where: {
              deletedAt: {
                [Op.lt]: thirtyDaysAgo,
              },
            },
            force: true, // Permanently delete the records
            transaction,
          });
        }
      });
      console.log('Successfully deleted old soft-deleted records');
    } catch (error) {
      console.error('Error deleting old soft-deleted records:', error);
    }
  });