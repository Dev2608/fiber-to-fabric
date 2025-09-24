'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('particular_List', [
      { particular: 'cartoon', type: JSON.stringify(['small', 'big', 'pallet', 'bhunagli', 'thermocol']) },
      { particular: 'rase', type: JSON.stringify(['tpm', 'non tpm', 'viscose']) },
      { particular: 'scrap', type: JSON.stringify(['fatka', 'pikas', 'raaz', 'fani', 'frem', 'lokhand', 'plastic']) },
      { particular: 'cut piss', type: JSON.stringify(['small', 'taka']) },
      { particular: 'yarn', type: JSON.stringify(['roll', 'tpm', 'non tpm', 'beam', 'dori']) }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('particular_List', null, {});
  }
};
