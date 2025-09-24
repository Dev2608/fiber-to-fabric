require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require('./src/services/cron.service')
const path = require('path');
const {encryptData, decryptData} = require("./src/utils/cryptoService")

var app = express();
var server = http.createServer(app);


const port = process.env.PORT || 10000;
const host = process.env.HOST || "0.0.0.0";

app.use(cors());
const indexRouter = require("./src/routes/index");
const  errorHandler  = require("./src/middleware/error.middleware");
const rateLimiter  = require("./src/Limiter");
const { apiLogger } = require("./src/middleware/apiLogger");
const bodyParser = require('body-parser');
const { sendEmail } = require("./src/utils/emailUtils");


app.use("/assets", express.static(path.join(__dirname, "src/constants/asset")));
app.use(bodyParser.json());
app.use(apiLogger)
app.use(rateLimiter)
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// app.use((req, res, next) => {
//   if (req.body && process.env.NODE_ENV === "production") {
//     req.body = decryptData(req.body);
//   }
// })

app.use((req, res, next) => {

  if(process.env.NODE_ENV !== "production"){
    return next()
  }
  const originalSend = res.json;

  res.json = function (body) {
    try {
      let encryptedBody;

      // Encrypt the response data before sending it to the client
      if (typeof body === 'object') {
        encryptedBody = encryptData(JSON.stringify(body)); // Encrypt JSON responses
      } else {
        encryptedBody = encryptData(body.toString()); // Encrypt string responses
      }

      // Call the original `res.send` method with encrypted data
      originalSend.call(this, encryptedBody);
    } catch (error) {
      console.error('Error encrypting response:', error);

      // Send an error response if encryption fails
      originalSend.call(
        this,
        JSON.stringify({ error: 'Failed to encrypt response' })
      );
    }
  };

  next();
})

app.use("/api", indexRouter);

// Error Handler
app.use(errorHandler)


server.listen(port, host,() => {
    console.log(`Server started on port ${port}. You can access it at http://${host}:${port}`);
});


server.on("error", (error) => {
    if (error.code === "EADDRINUSE") {
      console.error(`Port ${port} is already in use. Retrying...`);
      setTimeout(() => {
        server.close();
        server.listen(port);
      }, 1000);
    } else {
      console.error(error);
    }
  });
  
