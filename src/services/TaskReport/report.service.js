const { Op } = require('sequelize')
const models = require('../../models')
const pagination = require('../../utils/pagination')


const createOtherReport = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.other_reports.create(payload,{transaction})
        }
        return await models.other_reports.create(payload)
    } catch (error) {
        console.log('error ocure in create user',error)
        throw error
    }
}

const updateOtherReport = async ( payload, condition, transaction)=>{
    let res;
    if(transaction){
        res = await models.other_reports.update(payload, condition, {transaction})
    }else{
        res = await models.other_reports.update(payload, condition)
    }
    return await models.other_reports.findOne(condition)
}

const findOneOtherReport = async (condition)=>{
    try {
        return await models.other_reports.findOne(condition)
    } catch (error) {
        throw error
    }
}

const findAllOtherReport = async (condition, { page , pageSize},order)=>{
    try {
        let query = pagination({where : condition,order}, { page, pageSize })
        let rows = await models.other_reports.findAll(query)
        let count = await models.other_reports.count({where : condition})
        return { rows, count }
    } catch (error) {
        throw error
    }
}

const deleteOtherReport = async (condition, transaction)=>{
    try {
        let otherReport = await models.other_reports.findAll(condition)
        let res;
        if(transaction){
             res = await models.other_reports.destroy( condition, {transaction})
             
        }else{
            res = await models.other_reports.destroy(condition)
        }
        if(res){
            return otherReport
        }
        throw new Error('otherReport Fail To delete')
    } catch (error) {
        throw error
    }
}


const createEmployeeAttandanceReport = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.user_attendance_reports.create(payload, {transaction})
        }
        return await models.user_attendance_reports.create(payload)
    } catch (error) {
        throw error
    }
}

const createAbsentUsers = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.report_absentees.bulkCreate(payload, {transaction})
        }
        return await models.report_absentees.bulkCreate(payload)
    } catch (error) {
        throw error
    }
}

const findAllEmployeeAttendanceReportByQuery = async (query)=>{
    try {
        return await models.user_attendance_reports.findAll(query)
    } catch (error) {
        throw error
    }
}

const countTotalAttdanceReport = async (query)=>{
    try {
        return await models.user_attendance_reports.count(query)
    } catch (error) {
        throw error
    }
}

const deleteAbsentUsers = async (condition, transaction)=>{
    try {
        if(transaction){
            return await models.report_absentees.destroy(condition, {transaction})
        }
        return await models.report_absentees.destroy(condition)
    } catch (error) {
        throw error
    }
}


const getOneEmployeeAttendanceReport = async (condition)=>{
    try {
        return await models.user_attendance_reports.findOne(condition)
    } catch (error) {
        throw error
    }
}


const updateEmployeeAttendanceReport = async (payload, condition, transaction)=>{
    let res = null
    try {
        if(transaction){
            res = await models.user_attendance_reports.update(payload, condition, {transaction})
        }else{
            res = await models.user_attendance_reports.update(payload, condition)
        }
        return await models.user_attendance_reports.findOne(condition)
    } catch (error) {
        console.log(error)
        throw error
    }
}

const deleteEmployeeAttandanceReport = async (condition, transaction) => {
    let res = await models.user_attendance_reports.findOne(condition)
    try {
        if(transaction){
             await models.user_attendance_reports.destroy(condition, {transaction})
        }else{
             await models.user_attendance_reports.destroy(condition)
        }
        return res
    }catch (error) {
        console.log(error)
        throw error
    }
}


const findSearchEmployeeAttendanceReport = async ({search,fromDate, toDate})=>{
    try {
        let condition = []
        if(search){
          condition.push(`(u.first_name LIKE "%${search}%" OR u.last_name LIKE "%${search}%" OR u.username LIKE "%${search}%")`)
        }

        if(fromDate && toDate){
          condition.push(`(uar.attendance_date BETWEEN "${fromDate}" AND "${toDate}")`)
        }
        let whereCluase = ''
        if(condition.length){
            whereCluase += `WHERE ${condition.join(' AND ')}`
        }

        let query = `SELECT DISTINCT uar.id FROM user_attendance_reports uar 
        JOIN report_absentees ra ON ra.attendance_report_id = uar.id
        JOIN users u ON u.id = ra.user_id ${whereCluase}`

        return await models.sequelize.query(query, {
            type: models.sequelize.QueryTypes.SELECT
        })
    } catch (error) {
        throw error
    }
}


const getParticularWastageList = async (query = {})=>{
    try {
        return await models.particular_List.findAll(query)
    } catch (error) {
        throw error
    }
}

const createWastageSaleReport = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.wastage_sale_reports.bulkCreate(payload, {transaction})
        }
        return await models.wastage_sale_reports.create(payload)
    } catch (error) {
        throw error
    }
}

const getOneWastageSaleReport = async (query = {})=>{
    try {
        return await models.wastage_sale_reports.findOne(query)
    } catch (error) {
        throw error
    }
}

const updateWastageSaleReport = async (payload, condition, transaction)=>{
    try {
        if(transaction){
            return await models.wastage_sale_reports.update(payload, condition, {transaction})
        }
        return await models.wastage_sale_reports.update(payload, condition)
    } catch (error) {
        throw error
    }
}

const getWastageSaleReportList = async (query = {})=>{
    try {
        return await models.wastage_sale_reports.findAll(query)
    } catch (error) {
        throw error
    }
}

const countWastageSaleReport = async (query = {})=>{
    try {
        return await models.wastage_sale_reports.count(query)
    } catch (error) {
        throw error
    }
}

const totalWastageSaleReport = async (query = 'id', company_id)=>{
    try {
        let res = await models.sequelize.query(`SELECT SUM(${query}) AS totalSum FROM wastage_sale_reports WHERE deletedAt IS NULL AND company_id = ${company_id};`, { type: models.sequelize.QueryTypes.SELECT }) 
        return res[0].totalSum
    } catch (error) {
        throw error
    }
}

const createDenierWastageReport = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.denier_wise_wastage_reports.create(payload, {transaction})
        }
        return await models.denier_wise_wastage_reports.create(payload)
    } catch (error) {
        throw error
    }
}

const updateDenierWastageReport = async (payload, condition, transaction)=>{
    try {
        if(transaction){
            return await models.denier_wise_wastage_reports.update(payload, condition, {transaction})
        }
        return await models.denier_wise_wastage_reports.update(payload, condition)
    } catch (error) {
        throw error
    }
}

const findDenierWastageReportById = async (query = {})=>{
    try {
        return await models.denier_wise_wastage_reports.findOne(query)
    } catch (error) {
        throw error
    }
}

const deleteDenierWastageReport = async (condition, transaction)=>{
    try {
        if(transaction){
            return await models.denier_wise_wastage_reports.destroy(condition, {transaction})
        }else{
            return await models.denier_wise_wastage_reports.destroy(condition)
        }
    } catch (error) {
        throw error
    }
}


const getAllDenierWastageReport = async (query = {})=>{
    try {
        return await models.denier_wise_wastage_reports.findAll(query)
    } catch (error) {
        throw error
    }
}

const countAllDenierWastageReport = async (query = {})=>{
    try {
        return await models.denier_wise_wastage_reports.count(query)
    } catch (error) {
        throw error
    }
}

const createWastageTaskReport = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.wastage_report_tasks.create(payload, {transaction})
        }
        return await models.wastage_report_tasks.create(payload)
    } catch (error) {
        throw error
    }
}

const updateWastageTaskReport = async (payload, condition, transaction)=>{
    try {
        if(transaction){
            return await models.wastage_report_tasks.update(payload, condition, {transaction})
        }
        return await models.wastage_report_tasks.update(payload, condition)
    } catch (error) {
        throw error
    }
}

const getWastageTaskReportList = async (query = {})=>{
    try {
        return await models.wastage_report_tasks.findAll(query)
    } catch (error) {
        throw error
    }
}

const countWastageTaskReport = async (query = {})=>{
    try {
        return await models.wastage_report_tasks.count(query)
    } catch (error) {
        throw error
    }
}

const getOneWastageTaskReport = async (query = {})=>{
    try {
        return await models.wastage_report_tasks.findOne(query)
    } catch (error) {
        throw error
    }
}

const deleteWastageReportTask = async (condition, transaction)=>{
    try {
        if(transaction){
            return await models.wastage_report_tasks.destroy(condition, {transaction})
        }else{
            return await models.wastage_report_tasks.destroy(condition)
        }
    } catch (error) {
        throw error
    }
}

const createDailyTfoReport = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.daily_tfo_reports.create(payload, {transaction})
        }
        return await models.daily_tfo_reports.create(payload)
    } catch (error) {
        throw error
    }
}

const getDailyTfoReportById = async (query = {})=>{
    try {
        return await models.daily_tfo_reports.findOne(query)
    } catch (error) {
        throw error
    }
}

const updateDailyTfoReport = async (payload, condition, transaction)=>{
    let res = null 
    try {
        if(transaction){
            res = await models.daily_tfo_reports.update(payload, condition, {transaction})
        }else{
            res = await models.daily_tfo_reports.update(payload, condition)
        }
        return await models.daily_tfo_reports.findOne(condition)
    } catch (error) {
        throw error
    }
}

const deleteDailyTfoReport = async (condition, transaction)=>{
    try {
        if(transaction){
            return await models.daily_tfo_reports.destroy(condition, {transaction})
        }else{
            return await models.daily_tfo_reports.destroy(condition)
        }
    } catch (error) {
        throw error
    }
}

const getDailyTfoReportList = async (query = {})=>{
    try {
        return await models.daily_tfo_reports.findAll(query)
    } catch (error) {
        throw error
    }
}


const countDailyTfoReport = async (query = {})=>{
    try {
        return await models.daily_tfo_reports.count(query)
    } catch (error) {
        throw error
    }
}

const createRollStockReport = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.roll_stock_reports.create(payload, {transaction})
        }
        return await models.roll_stock_reports.create(payload)
    } catch (error) {
        throw error
    }
}

const rollStockReportList = async (query = {})=>{
    try {
        return await models.roll_stock_reports.findAll(query)
    } catch (error) {
        throw error
    }
}

const sumTotalRollStockReport = async (query = {})=>{
    try {
        return await models.roll_stock_reports.sum(query)
    } catch (error) {
        throw error
    }
}

const countRollStockReport = async (query = {})=>{
    try {
        return await models.roll_stock_reports.count(query)
    } catch (error) {
        throw error
    }
}

const createWindingReport = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.winding_drops_reports.create(payload, {transaction})
        }
        return await models.winding_drops_reports.create(payload)
    } catch (error) {
        throw error
    }
}

const getWindingReportById = async (query = {})=>{
    try {
        return await models.winding_drops_reports.findOne(query)
    } catch (error) {
        throw error
    }
}

const getWindingReportList = async (query = {})=>{
    try {
        return await models.winding_drops_reports.findAll(query)
    } catch (error) {
        throw error
    }
}

const countWindingReport = async (query = {})=>{
    try {
        return await models.winding_drops_reports.count(query)
    } catch (error) {
        throw error
    }
}

const updateWindingReport = async (payload, condition, transaction)=>{
    try {
        if(transaction){
            return await models.winding_drops_reports.update(payload, condition, {transaction})
        }
        return await models.winding_drops_reports.update(payload, condition)
    } catch (error) {
        throw error
    }
}

const getSumOfWindingReport = async (field, company_id)=>{
    try {
        return await models.winding_drops_reports.sum(field, {
            where: {
                company_id
            }
        })
    } catch (error) {
        throw error
    }
}


const deleteWindingReport = async (condition, transaction)=>{
    try {
        if(transaction){
            return await models.winding_drops_reports.destroy(condition, {transaction})
        }
        return await models.winding_drops_reports.destroy(condition)
    } catch (error) {
        throw error
    }
}

const createAssignRollReports = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.assign_roll_reports.bulkCreate(payload, {transaction})
        }
        return await models.assign_roll_reports.bulkCreate(payload)
    } catch (error) {
        throw error
    }
}

const updateAssignRollReports = async (payload, condition, transaction)=>{
    try {
        if(transaction){
            return await models.assign_roll_reports.update(payload, condition, {transaction})
        }
        return await models.assign_roll_reports.update(payload, condition)
    } catch (error) {
        throw error
    }
}

const deleteAssignRollReports = async (condition, transaction)=>{
    try {
        if(transaction){
            return await models.assign_roll_reports.destroy(condition, {transaction})
        }
        return await models.assign_roll_reports.destroy(condition)
    } catch (error) {
        throw error
    }
}

const getAssignRollReportsById = async (query = {})=>{
    try {
        return await models.assign_roll_reports.findOne(query)
    } catch (error) {
        throw error
    }
}

const getAssignRollReportsList = async (query = {})=>{
    try {
        return await models.assign_roll_reports.findAll(query)
    } catch (error) {
        throw error
    }
}

const countAssignRollReports = async (query = {})=>{
    try {
        return await models.assign_roll_reports.count(query)
    } catch (error) {
        throw error
    }
}

const sumAssignRollReports = async (columns = '', query = {})=>{
    try {
        return await models.assign_roll_reports.sum(columns,query)
    } catch (error) {
        throw error
    }
}

const createCheckTakaReport = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.check_taka_reports.bulkCreate(payload, {transaction})
        }
        return await models.check_taka_reports.bulkCreate(payload)
    } catch (error) {
        throw error
    }
}

const updateCheckTakaReport = async (payload, condition, transaction)=>{
    try {
        if(transaction){
            return await models.check_taka_reports.update(payload, condition, {transaction})
        }
        return await models.check_taka_reports.update(payload, condition)
    } catch (error) {
        throw error
    }
}

const deleteCheckTakaReport = async (condition, transaction)=>{
    try {
        if(transaction){
            return await models.check_taka_reports.destroy(condition, {transaction})
        }
        return await models.check_taka_reports.destroy(condition)
    } catch (error) {
        throw error
    }
}

const getCheckTakaReportById = async (query = {})=>{
    try {
        return await models.check_taka_reports.findOne(query)
    } catch (error) {
        throw error
    }
}

const getCheckTakaReportList = async (query = {})=>{
    try {
        return await models.check_taka_reports.findAll(query)
    } catch (error) {
        throw error
    }
}

const countCheckTakaReport = async (query = {})=>{
    try {
        return await models.check_taka_reports.count(query)
    } catch (error) {
        throw error
    }
}

const createNonPasarelaBeamStock = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.non_pasarela_beams.create(payload, {transaction})
        }
        return await models.non_pasarela_beams.create(payload)
    } catch (error) {
        throw error
    }
}

const createNonPasarelaBeamStockDetails = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.non_pasarela_beam_details.bulkCreate(payload, {transaction})
        }
        return await models.non_pasarela_beam_details.bulkCreate(payload)
    } catch (error) {
        throw error
    }
}

const findOneNonpasarelaBeamStock = async (query = {})=>{
    try {
        return await models.non_pasarela_beam_details.findOne(query)
    } catch (error) {
        throw error
    }
}

const createBeamLoad = async (payload, transaction)=>{
    try {
        if(transaction){
            return await models.loaded_beams.create(payload, {transaction})
        }
        return await models.loaded_beams.create(payload)
    } catch (error) {
        throw error
    }
}

const findOneBeamLoad = async (query = {})=>{
    try {
        return await models.loaded_beams.findOne(query)
    } catch (error) {
        throw error
    }
}

const updateBeamLoad = async (payload, condition, transaction)=>{
    try {
        if(transaction){
            return await models.loaded_beams.update(payload, condition, {transaction})
        }
        return await models.loaded_beams.update(payload, condition)
    } catch (error) {
        throw error
    }
}

const getNonpasarelaBeamList = async ({quality_id, company_id,is_job,is_secondary, machine_name})=>{
    try {
        const query = `
        SELECT
          rsbd.id as receive_size_beam_details_id,
          null as job_beam_receive_details_id,
          null as non_pasarela_beam_details_id, 
          rsbd.beam_no, 
          rsbd.secondary_job_beam_no, 
          rsbd.secondary_receive_beam_no, 
          rsbd.ends_or_tars, 
          rsbd.pano, 
          rsbd.meters,
          rsbd.taka,
          rsbd.is_pasarela
      FROM 
          receive_size_beam rsb
      JOIN 
          recieve_size_beam_details rsbd ON rsb.id = rsbd.receive_size_beam_id
      WHERE 
          rsb.company_id = ${company_id} 
          AND rsb.quality_id = ${quality_id}
          AND rsb.beam_type="non pasarela (primary)"
          AND rsbd.is_pasarela = 0

      UNION

      SELECT 
          null as receive_size_beam_details_id,
          jbrd.id as job_beam_receive_details_id,
          null as non_pasarela_beam_details_id,
          jbrd.beam_no, 
          jbrd.secondary_job_beam_no, 
          jbrd.secondary_receive_beam_no, 
          jbrd.tars AS ends_or_tars, 
          jbrd.pano, 
          jbrd.meter AS meters, 
          jbrd.taka,
          jbrd.is_pasarela 
      FROM 
          job_beam_receive jbr 
      JOIN 
          job_beam_receive_details jbrd ON jbrd.job_beam_receive_id = jbr.id
      WHERE 
          jbr.challan_beam_type="non pasarela (primary)"
          AND
          jbr.company_id = ${company_id}
          AND jbr.quality_id = ${quality_id}
          AND jbrd.is_pasarela = 0

      UNION

      SELECT
          null as receive_size_beam_details_id,
          null as job_beam_receive_details_id,
          npbd.id as non_pasarela_beam_details_id, 
          npbd.beam_no, 
          npbd.secondary_job_beam_no, 
          npbd.secondary_receive_beam_no, 
          npbd.ends_or_tars, 
          npbd.pano, 
          npbd.meters, 
          npbd.taka,
          npbd.is_pasarela 
      FROM 
          non_pasarela_beams npb 
      JOIN 
          non_pasarela_beam_details npbd ON npbd.non_pasarela_beam_id = npb.id
      WHERE 
          npb.company_id = ${company_id} 
          AND npb.quality_id = ${quality_id} AND npbd.is_pasarela = 0;
        `
        return await models.sequelize.query(`
        SELECT bl.id AS beam_load_id, npbd.id AS non_pasarela_beam_details_id, jbrd.id AS job_beam_receive_details_id, rsbd.id AS recieve_size_beam_details_id,rsbd.* ,npbd.* ,bl.* FROM loaded_beams bl
        LEFT JOIN non_pasarela_beam_details npbd ON bl.non_pasarela_beam_id = npbd.id
        LEFT JOIN job_beam_receive_details jbrd ON jbrd.id = bl.jbn_id
        LEFT JOIN recieve_size_beam_details rsbd ON rsbd.id = bl.pbn_id
        where bl.company_id = ${company_id} AND bl.quality_id = ${quality_id} AND status = "non-pasarela" AND is_job = ${is_job ? 1 : 0} AND is_secondary = ${is_secondary ? 1 : 0} AND machine_name = "${machine_name}"
        `,{type: models.sequelize.QueryTypes.SELECT})
    } catch (error) {
        throw error
    }
}

const getpasarelaBeamList = async ({quality_id, company_id, machine_name})=>{
   return await models.sequelize.query(`
   SELECT * FROM loaded_beams bl
   LEFT JOIN non_pasarela_beam_details npbd ON bl.non_pasarela_beam_id = npbd.id
   LEFT JOIN job_beam_receive_details jbrd ON jbrd.id = bl.jbn_id
   LEFT JOIN recieve_size_beam_details rsbd ON rsbd.id = bl.pbn_id
   where bl.company_id = ${company_id} AND bl.quality_id = ${quality_id} AND status = "pasarela" AND machine_name ="${machine_name}"
   `,{type: models.sequelize.QueryTypes.SELECT})
}

const getLoadedMachineList = async ({company_id, machine_name})=>{
    return await models.sequelize.query(`
    SELECT DISTINCT lb.machine_no, lb.machine_name
    FROM loaded_beams lb
    WHERE lb.company_id=${company_id} AND lb.machine_name="${machine_name}" AND lb.deletedAt IS NULL AND (
    lb.status IN ("running", "primary(advance)")
    OR (lb.status = "finished" AND lb.is_completed = 0)
 );
`,{type: models.sequelize.QueryTypes.SELECT})
}

const getLatBeamNo = async ({company_id, machine_name})=>{
    return await models.sequelize.query(`
    (SELECT beam_no AS last_beam_no
FROM non_pasarela_beam_details npbd
JOIN non_pasarela_beams npbs ON npbd.non_pasarela_beam_id=npbs.id
WHERE npbd.beam_no LIKE 'NBN%'
  AND npbd.company_id = ${company_id} 
  AND npbs.machine_name="${machine_name}"
ORDER BY npbd.id DESC LIMIT 1)
`,{type: models.sequelize.QueryTypes.SELECT})
}

const getSecondaryBeamList = async ({company_id, quality_id})=>{
    return await models.sequelize.query(`
        SELECT 
	 NULL AS secondary_job_beam_no,
	 rsbd.id AS secondary_receive_beam_no,
    rsbd.beam_no,  
    rsbd.ends_or_tars, 
    rsbd.pano, 
    rsbd.meters,
    rsbd.taka 
FROM 
    receive_size_beam rsb
JOIN 
    recieve_size_beam_details rsbd ON rsb.id = rsbd.receive_size_beam_id
WHERE 
    rsb.company_id = ${company_id} 
    AND rsb.quality_id = ${quality_id}
    AND rsb.beam_type = 'non pasarela (secondary)'

UNION

SELECT 
    jbrd.id AS secondary_job_beam_no,
    null AS secondary_receive_beam_no,
    jbrd.beam_no,  
    jbrd.tars AS ends_or_tars, 
    jbrd.pano, 
    jbrd.meter AS meters, 
    jbrd.taka 
FROM 
    job_beam_receive jbr 
JOIN 
    job_beam_receive_details jbrd ON jbrd.job_beam_receive_id = jbr.id
WHERE 
    jbr.company_id = ${company_id} 
    AND jbr.quality_id = ${quality_id}
    AND jbr.challan_beam_type = 'non pasarela (secondary)'
    `,{type: models.sequelize.QueryTypes.SELECT})
}

const getRunningBeamOnMachine = async ({company_id, machine_name, machine_no})=>{
    return await models.sequelize.query(`
    SELECT *                                                                                           
    FROM loaded_beams lb                                                                           
    WHERE lb.company_id=${company_id} AND lb.machine_name="${machine_name}" AND lb.status="running" AND lb.machine_no=${machine_no};
`,{type: models.sequelize.QueryTypes.SELECT})
}

const getLastNonPasarelaBeamNo = async ({company_id, quality_group})=>{
    let condition = ''
    if(quality_group !== "job"){
     condition = ' AND npbd.beam_no NOT LIKE "%NBN-%"'
    }
    return await models.sequelize.query(`
    SELECT MAX(npbd.beam_no) as beam_no
    FROM non_pasarela_beams npb
    JOIN non_pasarela_beam_details npbd ON npbd.non_pasarela_beam_id = npb.id
    WHERE npb.company_id = ${company_id} AND npb.quality_group = "${quality_group}" ${condition}
    `,{type: models.sequelize.QueryTypes.SELECT})
}

const getLoadedByBeamNo = async ({company_id, beam_no})=>{
    return await models.sequelize.query(`
    SELECT lb.id
FROM loaded_beams lb
LEFT JOIN job_beam_receive_details jbrd ON lb.jbn_id = jbrd.id
LEFT JOIN non_pasarela_beam_details npbd ON lb.non_pasarela_beam_id = npbd.id
LEFT JOIN recieve_size_beam_details rsbd ON lb.pbn_id = rsbd.id
WHERE jbrd.beam_no = '${beam_no}'
   OR npbd.beam_no = '${beam_no}'
   OR rsbd.beam_no = '${beam_no}' AND lb.company_id = ${company_id};
    `,{type: models.sequelize.QueryTypes.SELECT})
}

module.exports = {
    createOtherReport,
    updateOtherReport,
    findOneOtherReport,
    findAllOtherReport,
    deleteOtherReport,
    createEmployeeAttandanceReport,
    createAbsentUsers,
    countTotalAttdanceReport,
    deleteAbsentUsers,
    getOneEmployeeAttendanceReport,
    updateEmployeeAttendanceReport,
    deleteEmployeeAttandanceReport,
    findAllEmployeeAttendanceReportByQuery,
    findSearchEmployeeAttendanceReport,
    getParticularWastageList,
    createWastageSaleReport,
    getOneWastageSaleReport,
    updateWastageSaleReport,
    getWastageSaleReportList,
    countWastageSaleReport,
    createDenierWastageReport,
    updateDenierWastageReport,
    findDenierWastageReportById,
    deleteDenierWastageReport,
    getAllDenierWastageReport,
    countAllDenierWastageReport,
    createWastageTaskReport,   
    updateWastageTaskReport,
    getWastageTaskReportList,
    countWastageTaskReport,
    getOneWastageTaskReport,
    deleteWastageReportTask,
    createDailyTfoReport,
    getDailyTfoReportById,
    updateDailyTfoReport,
    deleteDailyTfoReport,
    getDailyTfoReportList,
    countDailyTfoReport,
    createRollStockReport,
    rollStockReportList,
    countRollStockReport,
    createWindingReport,
    getWindingReportById,
    updateWindingReport,
    deleteWindingReport,
    getWindingReportList,
    countWindingReport,
    createAssignRollReports,
    updateAssignRollReports,
    deleteAssignRollReports,
    getAssignRollReportsById,
    getAssignRollReportsList,
    countAssignRollReports,
    createCheckTakaReport,
    getCheckTakaReportById,
    getCheckTakaReportList,
    countCheckTakaReport,
    updateCheckTakaReport,
    deleteCheckTakaReport,
    sumAssignRollReports,
    totalWastageSaleReport,
    getSumOfWindingReport,
    sumTotalRollStockReport,
    createNonPasarelaBeamStock,
    createNonPasarelaBeamStockDetails,
    findOneNonpasarelaBeamStock,
    createBeamLoad,
    findOneBeamLoad,
    updateBeamLoad,
    getNonpasarelaBeamList,
    getpasarelaBeamList,
    getLoadedMachineList,
    getSecondaryBeamList,
    getRunningBeamOnMachine,
    getLastNonPasarelaBeamNo,
    getLatBeamNo,
    getLoadedByBeamNo
}