const { userService, permissionService } = require("../services");
const jwt = require("jsonwebtoken");
const catchAsync = require("../utils/catchAsync");
const {user_role} = require("../constants/user_role")
const models = require("../models");
const permissionController  = require("../controllers/permission.controller");
const { Op } = require("sequelize");

const   authVerification = async (req , res, next) => {
    const token = req.header("Authorization") || req.header("authorization");
    if (!token) return res.status(401).send("Access Denied");
    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await userService.findOneUser({
            where: { id: verified.user.id  }
         })
        if(!req.user) {
            throw new Error('Invalid Token')
        }

        if(req.query.page){
          req.query.page = Number(req.query.page)
        }

        if(req.query.pageSize){
          req.query.pageSize = Number(req.query.pageSize)
        }

        next()
    } catch (error) {
     if (error.name === 'TokenExpiredError')
       return res.status(401).send(error.message)
     return res.status(401).send("Invalid Token");
    }
}

const adminVerification = async (req , res, next) => {
    const token = req.header("Authorization") || req.header("authorization");
    if (!token) return res.status(401).send("Access Denied");
   try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await userService.findOneUser({
        where: { id: verified.user.id  }
     })
    if(user_role[req.user.role_id] === user_role[1]) {
        next() 
    } else {
        res.status(403).json({ error: 'Forbidden - Admin access required' });
      }
   } catch (error) {
    if (error.name === 'TokenExpiredError')
      return res.status(401).send(error.message)
    return res.status(401).send("Invalid Token");
   }
}

const superAdminVerification = async (req , res, next) => {
    const token = req.header("Authorization") || req.header("authorization");
    if (!token) return res.status(401).send("Access Denied");
   try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await userService.findOneUser({
        where: { id: verified.user.id  }
     })
    if(user_role[req.user.role_id] === user_role[14]) {
        next() 
    } else {
        res.status(403).json({ error: 'Forbidden - SuperAdmin access required' });
      }
   } catch (error) {
    if (error.name === 'TokenExpiredError')
      return res.status(401).send(error.message)
    return res.status(401).send("Invalid Token");
   }
}

const checkPermission = async (req , res, next) => {
    let user_id = req.user.id
    let company_id = req.query.company_id
    if(!company_id){
       return res.status(403).json({ error: 'No Company id found' });
    }
    let plainPath
    const baseUrl = req.baseUrl.replace('/api' , '')
    const path = req.path
    plainPath = path.replace(/\/\d+$/, '')
    console.log(plainPath, "palain path")
    let operation
    switch (plainPath) {
        case '/create':
            operation = 'create'
            break
        case '/add':
            operation = 'create'
            break
        case '/update':
            operation = 'update'
            break;
        case '/delete':
            operation = 'delete'
        case '/get':
            operation = 'read'
            break;
        case '/list':
            operation = 'read'
            break;
        default :
            operation = null
            break
    }
    const sub_module = baseUrl.split('/')[1]
    console.log(sub_module , operation , user_id , company_id, "done,,,,,,,,,,,,,,,,,,,,,,")
    const permission = await permissionController.checkPermissionGranted({
        sub_module , opration : operation , user_id , company_id
    })
     
    
     if(permission){
        next()
     }else{
        res.status(403).json({ error: 'Forbidden - Admin access required' });
     }
}


async function getYearCycle(req, res, next) {
    try {
        let company_id = req.query.company_id
        let end = req.query.end;
        let endInclude = req.query.endInclude;
      if (!end) {
          const currentDate = new Date();
          const currentYear = currentDate.getFullYear();
          const currentMonth = currentDate.getMonth() + 1; // Month is 0-indexed, so add 1
          end = currentMonth > 3 ? currentYear + 1 : currentYear; // Check if the month is after March
      }
      const startYear = end - 1;
      const endYear = end;
    
        // Determine the start and end dates for the year cycle
        const startDate = new Date(startYear, 2, 30); // March 30 of the start year
        const endDate = new Date(endYear, 2, 30); // March 30 of the end year
    
        // Base condition for orders within the year cycle
        const yearCycleCondition = {
          [Op.between]: [startDate, endDate],
        };

        if (endInclude) {
          const [key, value] = endInclude.split(',')
          req.condition = {
            company_id,
            [Op.or]: [
              { createdAt : yearCycleCondition}, // Orders within the year cycle
              {
                [Op.and]: [
                  { [key]: value }, // Orders with pending status
                  { createdAt: { [Op.lt]: startDate } } // Orders from the previous year
                ]
              }
            ]
          };
        } else {
          req.condition = { createdAt : yearCycleCondition,company_id };
        }
    
        // Add the pending condition if req.pending is true
        if (req.query.pending) {
          // req.condition = {
          //   company_id,
          //   [Op.or]: [
          //     { createdAt : yearCycleCondition}, // Orders within the year cycle
          //     {
          //       [Op.and]: [
          //         { status: 'pending' }, // Orders with pending status
          //         { createdAt: { [Op.lt]: startDate } } // Orders from the previous year
          //       ]
          //     }
          //   ]
          // };
        } 
    
        req.conditionSQL = getSQLCondition(end);
        next();
      } catch (error) {
        next(error); // Pass the error to the error handling middleware
      }
}


function getSQLCondition(endYear, value) {
  const startYear = endYear - 1; // The start year is one year before the end year
  const startDate = `${startYear}-03-01`; // March 1st of the previous year
  const endDate = `${endYear}-03-01`;    // March 1st of the given year

  // Generate SQL condition for the correct range
  return `${value} >= '${startDate}' AND ${value} < '${endDate}'`;
}

module.exports = {
    adminVerification,
    checkPermission,
    authVerification,
    getYearCycle,
    getSQLCondition,
    superAdminVerification
}