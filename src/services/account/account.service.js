const { forEach } = require('async');
const models = require('../../models');
const { createDateRange } = require('../../utils/fromAndToParser');
const { vehicleDeliveryList } = require('../userMaster/vehicle.service');
const { Op } = require('sequelize');
const { required } = require('joi');
const moment = require('moment');

const getLastCreditNoteNumber = async (company_id, transaction) => {
    try {
        const lastCreditNote = await models.credit_notes.findOne({
            where : {
                company_id
            },
            order: [
                ['id', 'DESC']
            ],
            limit: 1
        }, {transaction});

        if (!lastCreditNote) {
            return "CNS-1";
        }

        const split = lastCreditNote.credit_note_number.split("-");
        const number = parseInt(split[1]) + 1;

        return "CNS-" + number;
    } catch (error) {
        throw error;
    }
}


const getLastDebitNoteNumber = async (company_id) => {
    try {
        const lastDebitNote = await models.debit_notes.findOne({
            where : {
                company_id
            },
            order: [
                ['id', 'DESC']
            ],
            limit: 1
        });

        if (!lastDebitNote) {
            return "DNP-1";
        }
        let number = 0
        try {
            const split = lastDebitNote?.debit_note_number?.split("-");
            number = parseInt(split[1]) + 1;    
        } catch (error) {
            return "DNP-1";
        }
        

        return "DNP-" + number;
    } catch (error) {
        throw error;
    }
}

function getYearRange(isCurrent) {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();
  
    let startDate, endDate;
  
    // Check if we are after or in March (March = month 2)
    if (currentMonth >= 2) {
      if (isCurrent) {
        // Current year range: March of this year to March of next year
        startDate = new Date(currentYear, 2, 1); // March 1, current year
        endDate = new Date(currentYear + 1, 2, 1); // March 1, next year
      } else {
        // Previous year range: March of last year to March of this year
        startDate = new Date(currentYear - 1, 2, 1); // March 1, last year
        endDate = new Date(currentYear, 2, 1); // March 1, current year
      }
    } else {
      if (isCurrent) {
        // Current year range: March of last year to March of this year
        startDate = new Date(currentYear - 1, 2, 1); // March 1, last year
        endDate = new Date(currentYear, 2, 1); // March 1, current year
      } else {
        // Previous year range: March of two years ago to March of last year
        startDate = new Date(currentYear - 2, 2, 1); // March 1, two years ago
        endDate = new Date(currentYear - 1, 2, 1); // March 1, last year
      }
    }
  
    // Convert to SQL-friendly date format 'YYYY-MM-DD'
    const formatSQLDate = date => date.toISOString().split('T')[0];
  
    return {
      startDate: formatSQLDate(startDate),
      endDate: formatSQLDate(endDate)
    };
  }
 
  
const getWorkbasisSalaryReport = async ({user_id, company_id, from, to, allInhouseQuality}) => {
    try {   

        let qualityWiseMeters = [];
        for(let quality of allInhouseQuality){
            const monthly_report = await models.sequelize.query(`
                SELECT 
                    iq.quality_name,
                    iq.quality_group,
                    iq.production_rate,
                    iq.id AS quality_id,
                    SUM(fur.day_meter) AS total_day_meter,
                    SUM(fur.night_meter) AS total_night_meter,
                    COUNT(fur.machine_no) AS machine
                FROM 
                    folding_users_reports fur
                JOIN 
                    inhouse_quality iq 
                    ON fur.quality_id = iq.id
                WHERE 
                    fur.createdAt BETWEEN '${from}' AND '${to}' 
                    AND fur.deletedAt IS NULL                          
                    AND fur.company_id = "${company_id}" 
                    AND fur.user_id = ${user_id}
                    AND fur.quality_id = ${quality.id}
                GROUP BY 
                    iq.quality_name, 
                    iq.quality_group, 
                    iq.id,
                    iq.production_rate,
                    fur.machine_no
                ORDER BY 
                    iq.quality_name;
                `, {
                type: models.sequelize.QueryTypes.SELECT
              })  
            
            qualityWiseMeters.push({quality,monthly_report})
        } 

        return qualityWiseMeters
    }catch (error) {
        throw error;
    }
}

const getBeamPasariaSalaryReport = async ({
  user_id,
  company_id,
  from,
  to,
  allInhouseQuality,
}) => {
  try {
    let qualityWiseBeams = [];
    
    for (let quality of allInhouseQuality) {

      let dateWiseBeams = {};
  
      let startDate = new Date(from);
      let endDate = new Date(to);
  
      while (startDate <= endDate) {
        const formattedDate = startDate.toISOString().split("T")[0]; 
        dateWiseBeams[formattedDate] = {
          pissing_beams: [],
          pasarela_beams: [],
        }; 
        startDate.setDate(startDate.getDate() + 1); 
      }

      let quality_date_wise_beams = dateWiseBeams

      // Fetch all pasarela beam related information ===================================
      let pasarela_beams = await models.loaded_beams.findAll({
        attributes: {
          include: [[models.Sequelize.literal("'pasarela_beams'"), "type"]],
        }, // Add this attributes as type 
        where: {
          company_id,
          quality_id: quality.id,
          pasarela_id: user_id,
          pasarela_date: createDateRange(from, to),
        },
        include : [
          {
            model : models.non_pasarela_beam_details
          }, 
          {
            model: models.job_beam_receive_details
          }, 
          {
            model: models.recieve_size_beam_details
          }
        ]
      });

      // Fetch all pissing beam related information ======================================
      let pissing_beams = await models.loaded_beams.findAll({
        attributes: {
          include: [[models.Sequelize.literal("'pissing_beams'"), "type"]],
        }, // Add this attributes as type 
        where: {
          company_id,
          quality_id: quality.id,
          is_pissing: true,
          pissing_user_id: user_id,
          pissing_date: createDateRange(from, to),
        },
        include : [
          {
            model : models.non_pasarela_beam_details
          }, 
          {
            model: models.job_beam_receive_details
          }, 
          {
            model: models.recieve_size_beam_details
          }
        ]
      });

      // Total beam realted information
      const total_beam = [...pasarela_beams, ...pissing_beams];
      
      let pasarela_tars_count = 0; 
      let pissing_tars_count = 0 ; 

      // Check beam related information 
      total_beam.forEach((beam) => {
        const obj =
            beam?.non_pasarela_beam_detail ||
            beam?.recieve_size_beam_detail ||
            beam?.job_beam_receive_detail;

        let tars = obj?.ends_or_tars || obj?.tars ;
        
        quality_date_wise_beams[moment(beam.pasarela_date).format("YYYY-MM-DD")] = quality_date_wise_beams[
          moment(beam.pasarela_date).format("YYYY-MM-DD")
        ];
        if (beam.type === "pissing_beams") {
          quality_date_wise_beams[moment(beam.pasarela_date).format("YYYY-MM-DD")].pissing_beams.push(beam);
          pissing_tars_count += +tars ; 
        } else {
          quality_date_wise_beams[moment(beam.pasarela_date).format("YYYY-MM-DD")].pasarela_beams.push(beam);
          pasarela_tars_count += +tars ; 
        }
      });

      qualityWiseBeams.push({
        quality,
        pasarela_beams_count: pasarela_beams.length,
        pissing_beam_counts: pissing_beams.length,
        quality_date_wise_beams,
        total_beam: total_beam.length, 
        pasarela_tars_count, 
        pissing_tars_count
      });
      return qualityWiseBeams ; 
    }

    return qualityWiseBeams;
  } catch (error) {
    throw error;
  }
};

const getBeamWarperSalaryReport = async ({user_id, company_id, from, to, allInhouseQuality}) => {
    try {
      
      let qualityWiseBeams = []

      for(let quality of allInhouseQuality){

        let dateWiseBeams = {};
  
        let startDate = new Date(from);
        let endDate = new Date(to);
    
        while (startDate <= endDate) {
          const formattedDate = startDate.toISOString().split("T")[0]; // Format date as YYYY-MM-DD
          dateWiseBeams[formattedDate] = {
            pissing_beams: 0,
            pasarela_beams: 0,
            pissing_beam_details: [],
            pasarela_beam_details: []
          }; // Or any initial value you want
          startDate.setDate(startDate.getDate() + 1); // Move to the next day
        }

        let quality_date_wise_beams = dateWiseBeams
          
        const beams = await models.loaded_beams.findAll({
          where : {
              company_id,
              quality_id : quality.id,
              warper_user_id : user_id,
              warping_date : createDateRange(from, to)
          },
          include : [
            {
              model : models.non_pasarela_beam_details
            }, 
            {
              model: models.job_beam_receive_details
            }, 
            {
              model: models.recieve_size_beam_details
            }
          ]
        })

        let primary_beam_taka = 0 ;
        let primary_beam_meter = 0 ;
        let secondary_beam_taka = 0 ;
        let secondary_beam_meter = 0 ;
        beams.map((element) => {
          let beam_details = element?.non_pasarela_beam_detail  ;
          if (element?.is_secondary){
            secondary_beam_taka += beam_details.taka ; 
            secondary_beam_meter += beam_details.meters || 0 ; 

          } else {
            primary_beam_taka += beam_details.taka
            primary_beam_meter += beam_details.meters || 0
          }
        })

        beams.forEach((beam) => {
          quality_date_wise_beams[moment(beam.warping_date).format("YYYY-MM-DD")].pasarela_beam_details.push(beam);
        });

        qualityWiseBeams.push({
            quality,
            quality_date_wise_beams, 
            total_wraper_beam : beams.length, 
            primary_beam_taka,
            primary_beam_meter,
            secondary_beam_meter, 
            secondary_beam_taka 
        }) 
      }
        
      return qualityWiseBeams
    }catch (error) {
        throw error;
    }
}

const getMonthlySalaryReportForVehicle = async ({user_id, company_id, from, to, allInhouseQuality}) => {
    try {
     const report =  await vehicleDeliveryList({
        vehicle_id:user_id, company_id, from, to
     })

     total_amount = report.reduce((a, b) => a + Number(b?.amount), 0);
     
     return {total_amount, report}
    }catch (error) {
        throw error;
    }
}

function getDateRangesForHalfMonthPair(monthYear) {
    // Split the input into month and year
    const [month, year] = monthYear.split('-').map(Number);
    
    // First range: 1st to 15th
    const from1 = new Date(year, month - 1, 1); // Start of the month
    const to1 = new Date(year, month - 1, 15); // 15th of the month
    
    // Second range: 16th to last day of the month
    const from2 = new Date(year, month - 1, 16); // 16th of the month
    const to2 = new Date(year, month, 0); // Last day of the month
    
    // Full range: 1st to last day of the month
    const fullFrom = new Date(year, month - 1, 1); // Start of the month
    const fullTo = new Date(year, month, 0); // Last day of the month
    
    return {
        firstRange: { from: from1, to: to1 },
        secondRange: { from: from2, to: to2 },
        fullRange: { from: fullFrom, to: fullTo }
    };
}

function generateMonthlyObjectsWithParticularNames(start, end, particularNames) {
  const result = {};
  const startDate = new Date(start + "-01"); // Start date
  const endDate = new Date(end + "-01"); // End date

  const initial_value = {
    total : 0
  }

  let particularList = particularNames.reduce((acc, value) => {
    acc[value.particular_name] = initial_value
    return acc;
  }, {});

  particularList = {
    ...particularList,
    "tempa_rent" : initial_value,
    "job_salary" : initial_value,
    "power_cost" : initial_value,
    "millgine_or_oil_billed_expenses" : initial_value,
    "total_wages_and_advance" : initial_value
  }

  let currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0'); // Ensure 2-digit month format
    const monthKey = `${month}-${year}`;

    // Add the month's object to the result
    result[monthKey] = {
      range: {
        start: `${year}-${month}-01`,
        end: `${year}-${month}-${new Date(year, month, 0).getDate()}`,
      },
      particular_list: { ...particularList },
    };

    // Move to the next month
    currentDate.setMonth(currentDate.getMonth() + 1);
  }

  return result;
}

const getTotalAmountFromPassBook = async ({isWithdraw, particular_name, company_id, dateRange}) => {
  const result = await models.passbook_audit.findAll({
    where: {
      is_withdraw: isWithdraw,
      company_id: company_id,
      voucher_date: dateRange,
      particular_type: particular_name,
    }
  });
  return {
    records : result,
    total: result.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0
  };  // Ensure fallback to 0 if null/undefined
};


const updateParticularList = async (company_id, from, to, particular_list) => {
  // Helper function to fetch total amount based on conditions
  const dateRange = { [Op.between]: [from, to] }
  // Process each particular_name in particular_list
  for (const [particular_name, value] of Object.entries(particular_list)) {
    try {
      // Fetch total withdraw and total deposit amounts in parallel
     
      switch(particular_name){
         case 'tempa_rent':
          const tempaRecords = await getMonthlySalaryReportForVehicle({
            company_id, from, to, user_id : null 
          })
         
          particular_list[particular_name] = {
            ...value,  // Keep the existing properties
            records : tempaRecords.report,
            total: tempaRecords.total_amount
          };
         
         break;
         case 'gas':

           const records = await models.general_purchase_entries.findAll({
             where : {
               company_id,
               createdAt : dateRange
             },
             include : [{
              model : models.supplier,
              required : true,
              where : {
                supplier_name : particular_name
              }
             }]
           })

           const total = records.reduce((acc, curr) => {
             return acc + Number(curr.grand_total)
           }, 0)

           particular_list[particular_name] = {
             ...value, 
             records,
             total
           };

         break;
         case "millgine_or_oil_billed_expenses" : 

         const millgineRecords = await models.general_purchase_entries.findAll({
           where : {
             company_id,
             createdAt : dateRange
           },
           include : [{
            model : models.supplier,
            required : true,
            where : {
              supplier_name : "millgine"
            }
           }]
         }) 

         const millgineTotal = millgineRecords.reduce((acc, curr) => {
           return acc + Number(curr.grand_total)
         }, 0)

         particular_list[particular_name] = {
           ...value, 
           records : millgineRecords,
           total : millgineTotal
         };
         break; 
         
         case "total_wages_and_advance" : 
           
         const salary_paid = await models.user_salary_paid_logs.findAll({
           where : {
             company_id,
             from : from,
             to : to
           },
           include : [{
            model : models.users,
            required : true,
            where : {
              role_id : {
                [Op.ne] : 9
              }
            }
           }]
         })

         const total_paid = salary_paid.reduce((acc, curr) => {
           return acc + Number(curr.total_amount)
         }, 0)

         particular_list[particular_name] = {
           ...value, 
           records : salary_paid,
           total : total_paid
         };

         break;


         case "interest_paid" : 
          
         const [total_withdraws_intrest_paid, total_deposits_intrest_paid] = await Promise.all([
          getTotalAmountFromPassBook({
            isWithdraw: true,
            particular_name,
            company_id,
            dateRange
          }),
          getTotalAmountFromPassBook({
            isWithdraw: false,
            particular_name,
            company_id,
            dateRange
          }),
        ]);


        const cashbookStatement = await models.cashbook_audit.findAll({
          where : {
            company_id,
            particular_type : particular_name,
            voucher_date : dateRange
          }
        })

        const total_intrest_paid = cashbookStatement.reduce((acc, curr) => {

          if(curr.is_withdraw){
            return acc + Number(curr.amount)
          }

          return acc
        }, 0)


  
        // Update the particular_list entry
         
         const credit_note = models.credit_notes.findAll({
          attributes : {
            include : [
              [models.sequelize.literal(`'credit_notes'`), 'model']
            ]
          },
           where : {
             company_id,
             credit_note_type : "other",
             createdAt : dateRange
           },
           include : [{
            model : models.credit_note_details,
            required : true
           }]
         })

         const total_credit_note = credit_note.reduce((acc, curr) => {
           return acc + Number(curr.net_amount)
         }, 0)


         const debit_note = models.debit_notes.findAll({
           attributes : {
             include : [
               [models.sequelize.literal(`'debit_notes'`), 'model']
             ]
           },
           where : {
             company_id,
             debit_note_type : "other",
             createdAt : dateRange
           },
           include : [{
            model : models.debit_note_details,
            required : true
           }]
         })

         const total_debit_note = debit_note.reduce((acc, curr) => {
           return acc + Number(curr.net_amount)
         }, 0)


         const total_add = total_credit_note - total_debit_note

         particular_list[particular_name] = {
          ...value,  // Keep the existing properties
          records : [...total_withdraws_intrest_paid.records, ...total_deposits_intrest_paid.records, ...credit_note, ...debit_note],
          total: ((Number(total_withdraws_intrest_paid.total)+ Number(total_intrest_paid)) - Number(total_deposits_intrest_paid.total)) + total_add,  // Calculate total
        };
          
          break;
         default :
         const [total_withdraws, total_deposits] = await Promise.all([
          getTotalAmountFromPassBook({
            isWithdraw: true,
            particular_name,
            company_id,
            dateRange
          }),
          getTotalAmountFromPassBook({
            isWithdraw: false,
            particular_name,
            company_id,
            dateRange
          }),
        ]);
  
        // Update the particular_list entry
        particular_list[particular_name] = {
          ...value,  // Keep the existing properties
          records : [...total_withdraws.records, ...total_deposits.records],
          total: Number(total_withdraws.total) - Number(total_deposits.total),  // Calculate total
        };
        break;
      }



     
    } catch (error) {
      console.error(`Error updating ${particular_name}:`, error);
    }
  }

  return particular_list;
};


module.exports = {
    getLastCreditNoteNumber,
    getLastDebitNoteNumber,
    getYearRange,
    getWorkbasisSalaryReport,
    getMonthlySalaryReportForVehicle,
    getDateRangesForHalfMonthPair,
    getBeamPasariaSalaryReport,
    getBeamWarperSalaryReport,
    generateMonthlyObjectsWithParticularNames,
    updateParticularList
}




// if work basis paids then with in from and to pais all folding production reports
// map user and paid with in from and to and amount paid
//if user has advanced salary then clear all adavance salary for those from and to  