const { userActivityService } = require("../services");
const ApiError = require("../utils/apiError");
const removeAPILogArray = require("../constants/ignoreApiTrack");

const doesAnyKeywordExistInURL = (url, keywords) => {
  return keywords.some(keyword => url.includes(keyword));
}

const apiLogger = (req, res, next) => {
    const { method, originalUrl, body, query, params } = req;
    const startTime = new Date();
    if(!req.query?.company_id && !doesAnyKeywordExistInURL(originalUrl,["current-user", "resend-otp", "verify-otp", "login", "signup", "company","forget-password","reset-password"])){
      throw new ApiError(400, "company_id is missing in query paramter")
    }
    const finish = async () => {
      const endTime = new Date();
      const responseTime = endTime - startTime;
  
      const logMessage = {
        timestamp: startTime.toISOString(),
        method,
        originalUrl,
        body,
        query,
        params,
        statusCode: res.statusCode,
        responseTime: `${responseTime}ms`,
      };
     

      const url = logMessage.originalUrl
      let split_URL = url.split("/")
      let last_element_is_number = !isNaN(split_URL[split_URL.length - 1]) 
      if(last_element_is_number) split_URL.pop()
      const exist = doesAnyKeywordExistInURL(url,removeAPILogArray)
      if(req?.user && logMessage.method !== "GET" && !exist && req.query?.company_id  ){
        let action;
        switch(logMessage.method){
          case "POST":
            action = "created"
            break;
          case "PUT":
            action = "updated"
            break;
          case "PATCH":
              action = "updated"
              break;
          case "DELETE":
            action = "deleted"
            break;
            default : 
             break;
        }
        await userActivityService.createUserActivity({
          company_id : req?.query?.company_id,
          user_id : req?.user?.dataValues?.id,
          username : req?.user?.dataValues?.username,
          role_id : req?.user?.dataValues?.role_id,
          activity : res?.locals?.message ?? split_URL.slice(2).join(' '),
          action : action
        })  
      }
      console.log(`${logMessage.method} ${logMessage.originalUrl}`, logMessage.statusCode, `${responseTime}ms`)
    };
    res.once('finish', finish);
    next();
  }

module.exports = {
    apiLogger
}