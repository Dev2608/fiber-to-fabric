const models = require('../../models');
const { createDateRange } = require('../../utils/fromAndToParser');
const pagination = require('../../utils/pagination');

const createVehicle = async (payload,transaction) => {
    try {
        if(transaction){
            return await models.vehicles.create(payload, {transaction})
        }
        return await models.vehicles.create(payload)
    } catch (error) {
        throw error
    }
};

const updateVehicle = async (payload, condition, transaction) => {
    try {
        let res;
        if(transaction){
           res = await models.vehicles.update(payload, condition , { transaction })
        }else{
            res = await models.vehicles.update(payload, condition)
        }
        return await models.vehicles.findOne(condition)
    } catch (error) {
        throw error
    }
};

const getAllvehicles = async (conditions,{ page, pageSize },order) => {
    try {
        const query = pagination({where : conditions,order, include : [{
            model : models.vehicles,
            required : true
           }]}, { page, pageSize })

        const rows = await models.users.findAll(query)
        const count = await models.users.count({where : conditions})
        return { rows, count }
    } catch (error) {
        throw error
    }
};


const vehicleDeliveryList = async ({company_id, user_id, vehicle_id, from, to}) => {
    try {

        // Sale challan related condition 
        let sale_challan_condition = {
            company_id,
            createdAt : createDateRange(from, to)
        }
        
        // Job beam send related condition 
        let job_beam_sent_condition = {
              company_id,
            createdAt : createDateRange(from, to)
        }

        // Job yarn sent related condition 
        let job_yarn_sent_condition = {
            company_id,
            createdAt : createDateRange(from, to)
        }

        // Sale == Yarn sale related condition 
        let yarn_sale_condition = {
            company_id,
            createdAt : createDateRange(from, to)
        }

        // Sale == Job work related condition 
        let job_work_condition = {
            company_id,
            createdAt : createDateRange(from, to)
        }

        // Sale ===  Beam sale related condition 
        let beam_sale_condition = {
            company_id,
            createdAt : createDateRange(from, to)
        }

        let taka_return_condition = {
            company_id,
        }


        if(vehicle_id){
            sale_challan_condition.vehicle_id = vehicle_id;
            job_beam_sent_condition.vehicle_id = vehicle_id;
            job_yarn_sent_condition.vehicle_id = vehicle_id;
            yarn_sale_condition.vehicle_id = vehicle_id ; 
            job_work_condition.vehicle_id = vehicle_id ; 
            beam_sale_condition.vehicle_id = vehicle_id ; 
        }

        let report = [];

        // Fetch sale challan related information =========================
        const saleChallans = await models.sale_challans.findAll({
            where : sale_challan_condition,
            include : [
                {
                    model : models.sale_challan_types,
                },
                {
                    model : models.sale_challan_details,
                },
                {
                    model : models.users,
                    as : "vehicle",
                    include : {
                        model : models.vehicles
                    }
                }
            ]
        })

        // Sale challan total calculation 
        for(let challan of saleChallans){
            let amount = 0;
            let rateType = challan.vehicle.vehicle.rateType;
            let rate = challan.vehicle.vehicle.pricePerRate;

            if(rateType == "perMeter"){
                amount = Number(challan.total_meter) * Number(rate);
            }
            if(rateType == "perTaka"){
                amount = Number(challan.total_taka) * Number(rate);
            }

            report.push({
                id : challan.id,
                model : "sale_challans",
                createdAt : challan.createdAt,
                challan_no : challan.challan_no,
                vehicle_user : challan.vehicle,
                total_taka :  challan.total_taka,
                total_meter :  challan.total_meter,
                delivery_charge : null,
                amount : amount,
                kg : null,
                sale_challan_types : challan.sale_challan_types.map((item) => item.sale_challan_type) 
            })
        }

        // Job beam sent related flow 
        const job_beam_sent = await models.job_beam_sent.findAll({
            condition :job_beam_sent_condition ,
            include : [
                {
                    model : models.users,
                    as : "vehicle",
                    include : {
                        model : models.vehicles
                    }
                }
            ]
        })


        for(let challan of job_beam_sent){
            report.push({
                id : challan.id,
                model : "job_beam_sent",
                createdAt : challan.createdAt,
                challan_no : challan.challan_no,
                vehicle_user : challan.vehicle,
                total_taka :  challan.total_taka,
                total_meter :  challan.total_meter,
                delivery_charge : challan.delivery_charge,
                kg : challan.kg,
                amount : challan.delivery_charge,
            })
        }

        // Job yarn sent challan related information 
        const yarn_sent_challan = await models.job_yarn_sent.findAll({
            condition : job_yarn_sent_condition,
            include : [
                {
                    model : models.users,
                    as : "vehicle",
                    include : {
                        model : models.vehicles
                    }
                },
                {
                    model : models.job_yarn_sent_details,
                }
            ]
        })


        for(let challan of yarn_sent_challan){
            let kg = 0;
            for(let item of challan.job_yarn_sent_details){
                kg += item.kg
            }
            report.push({
                id : challan.id,
                model : "job_yarn_sent",
                createdAt : challan.createdAt,
                challan_no : challan.challan_no,
                vehicle_user : challan.vehicle,
                total_taka :  null,
                total_meter :  null,
                delivery_charge : challan.delivery_charge,
                kg : kg,
                amount : challan.delivery_charge,
            })
        }
    

        // Sale return related flow calculations
        const sale_challan_return = await models.sale_challan_return.findAll({
            where : taka_return_condition,
            include : [
                {
                    model :  models.sale_challans,
                    condition : sale_challan_condition,
                    required : true,
                    include : [
                        {
                            model : models.sale_challan_details,
                        },
                        {
                            model : models.users,
                            as : "vehicle",
                            include : {
                                model : models.vehicles
                            }
                        }
                    ]
                }
            ]
        })

        for(let challan of sale_challan_return){
            let amount = 0;
            let rateType = challan.sale_challan.vehicle.vehicle.rateType;
            let rate = challan.sale_challan.vehicle.vehicle.pricePerRate;
            let meter = 0
            let taka = 0

            const sale_retrun_id = challan.id;

            for(let item of challan.sale_challan.sale_challan_details){
                if(item.sale_challan_return_id == sale_retrun_id){
                    meter += item.meter
                    taka += 1
                }
            }

            if(rateType == "perMeter"){
                amount = Number(meter) * Number(rate);
            }
            if(rateType == "perTaka"){
                amount = Number(taka) * Number(rate);
            }

            report.push({
                id : challan.id,
                model : "sale_challan_return",
                createdAt : challan.sale_challan.createdAt,
                challan_no : challan.sale_challan.challan_no,
                vehicle_user : challan.sale_challan.vehicle,
                total_taka :  taka,
                total_meter :  meter,
                delivery_charge : null,
                amount : amount,
                kg : null,
            })
        }

        // Job work related challan informatin
        const job_work_challan = await models.job_works.findAll({
            where : job_work_condition, 
            include: [ 
                {
                    model : models.users,
                    as : "vehicle",
                    include : {
                        model : models.vehicles
                    }
                }

            ]
        })

        for (let challan of job_work_challan){

            // Taka = quantity 
            // Meter = KG 
             
            let amount = 0 ;
            let total_meter = 0 ;
            let total_taka = 0 ; 
            let rateType = challan.vehicle.vehicle.rateType;
            let rate = challan.vehicle.vehicle.pricePerRate;

            if(rateType == "perMeter"){
                amount = Number(challan.kg) * Number(rate);
                total_meter += +challan?.kg || 0 ; 
            }
            if(rateType == "perTaka"){
                amount = Number(challan.quantity) * Number(rate);
                total_taka += +challan?.quantity || 0 ; 
            }
            
            report.push({
                id : challan.id,
                model : "job_work_challan",
                createdAt : challan.createdAt,
                challan_no : challan.challan_no,
                vehicle_user : challan.vehicle,
                total_taka :  total_taka,
                total_meter :  total_meter,
                delivery_charge : amount,
                amount : amount,
                kg : null,
            })
        }


        // Sale === Yarn sale challan related information 
        const yarn_sale_challan = await models.yarn_sales.findAll({
            where: yarn_sale_condition, 
            include: [ 
                {
                    model : models.users,
                    as : "vehicle",
                    include : {
                        model : models.vehicles
                    }
                }

            ]
        })

        for (let challan of yarn_sale_challan){
            // Taka = quantity 
            // Meter = KG 
             
            let amount = 0 ;
            let total_meter = 0 ;
            let total_taka = 0 ; 
            let rateType = challan.vehicle.vehicle.rateType;
            let rate = challan.vehicle.vehicle.pricePerRate;

            if(rateType == "perMeter"){
                amount = Number(challan.kg) * Number(rate);
                total_meter += +challan?.kg || 0 ; 
            }
            if(rateType == "perTaka"){
                amount = Number(challan.quantity) * Number(rate);
                total_taka += +challan?.quantity || 0 ; 
            }

            report.push({
                id : challan.id,
                model : "yarn_sale_challan",
                createdAt : challan.createdAt,
                challan_no : challan.challan_no,
                vehicle_user : challan.vehicle,
                total_taka :  total_taka,
                total_meter :  0,
                delivery_charge : amount,
                amount : amount,
                kg : total_meter,
            })
        }


        // Sale == Beam sale challan related information 
        const beam_sale_challan = await models.beam_sale.findAll({
            where: beam_sale_condition, 
            include: [
                {
                    model: models.beam_sale_detail,
                    include: [
                        {
                            model: models.loaded_beams,
                            include: [
                            {
                                model: models.job_beam_receive_details,
                                required: false,
                            },
                            {
                                model: models.non_pasarela_beam_details,
                                required: false,
                            },
                            {
                                model: models.recieve_size_beam_details,
                                required: false,
                            },
                            ],
                        },
                    ], 
                }, 
                {
                    model : models.users,
                    as : "vehicle",
                    include : {
                        model : models.vehicles
                    }
                }   
            ]
        })


        for(let challan of  beam_sale_challan){
            console.log("Run this functionality") ;
            
            let amount = 0 ;
            let total_meter = 0 ;
            let total_taka = 0 ; 
            let rateType = challan.vehicle.vehicle.rateType;
            let rate = challan.vehicle.vehicle.pricePerRate;

            let object = challan?.loaded_beam?.non_pasarela_beam_detail || 
                challan?.loaded_beam?.recieve_size_beam_detail || 
                challan?.loaded_beam?.job_beam_receive_detail

            total_taka = object?.taka || 0 ; 
            total_meter = object?.meters || object?.meter || 0 ; 
            
            if(rateType == "perMeter"){
                amount = Number(total_meter) * Number(rate);
            }
            if(rateType == "perTaka"){
                amount = Number(total_taka) * Number(rate);
            }
            
            report.push({
                id : challan.id,
                model : "beam_sale_challan",
                createdAt : challan.createdAt,
                challan_no : challan.challan_no,
                vehicle_user : challan.vehicle,
                total_taka :  total_taka,
                total_meter :  total_meter,
                delivery_charge : amount,
                amount : amount,
                kg : null,
            })
        }

        return report
    } catch (error) {
        throw error
    }
};

module.exports = {
    createVehicle,
    updateVehicle,
    getAllvehicles,
    vehicleDeliveryList
}