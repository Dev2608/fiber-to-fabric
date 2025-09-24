const nodemailer = require('nodemailer');
const ejs = require('ejs');
const puppeteer = require('puppeteer');
const path = require('path');
const wkhtmltopdf = require("wkhtmltopdf");

const renderHTML = async (fileName,data) => await ejs.renderFile(path.join(__dirname, "template", `${fileName}.ejs`), data)
async function generatePDF(fileName,data, isA3) {
    // try {
    //     const html = await ejs.renderFile(path.join(__dirname, "template", `${fileName}.ejs`), data);
    //     const browser = await puppeteer.launch();
    //     const page = await browser.newPage();
    //     await page.setContent(html, { waitUntil: "domcontentloaded" });

    //     // Generate PDF as a buffer (not saving to file)
    //     let scale = 1;
    //     if(fileName === "job-work") scale = 0.8
    //     const pdfBuffer = await page.pdf({ format: "A4", printBackground: true, scale });

    //     await browser.close();
    //     return pdfBuffer;
    // } catch (error) {
    //     console.error("Error generating PDF:", error);
    //     throw error;
    // }

    try {
        // Render the EJS template into HTML
        const html = await ejs.renderFile(path.join(__dirname, "template", `${fileName}.ejs`), data);

        const current_machine = process.env.MACHINE  ; 

        if (current_machine == "windows"){
            wkhtmltopdf.command = "C:\\Program Files\\wkhtmltopdf\\bin\\wkhtmltopdf.exe" ; 
        }   else {
            wkhtmltopdf.command = "/usr/bin/wkhtmltopdf";
        }

        // Convert HTML to PDF using wkhtmltopdf
        return new Promise((resolve, reject) => {
            const pdfBuffer = [];
            const pdfStream = wkhtmltopdf(html, { 
                pageSize: isA3 == undefined?"A4":"A3",
                output: null, // Ensure output is null to return a buffer
                marginTop: '5mm',
                marginBottom: '5mm',
                marginLeft: '5mm',
                marginRight: '5mm',
                disableSmartShrinking: false
            });

            pdfStream.on("data", chunk => pdfBuffer.push(chunk));
            pdfStream.on("end", () => resolve(Buffer.concat(pdfBuffer)));
            pdfStream.on("error", reject);
        });
    } catch (error) {
        console.error("Error generating PDF:", error);
        throw error;
    }
}

function formatFileName(name) {
    return name
      .trim()                             // Remove leading/trailing spaces
      .replace(/[\/\\?%*:|"<>]/g, '')      // Remove characters not allowed in file names
      .replace(/\s+/g, '_');              // Replace spaces with underscores
}


async function sendEmail({pdfBuffer, html, to, subject, message, file_name }) {
    try {
        let transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,   
            port: process.env.EMAIL_PORT,
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
        },
        });


        let attach_file_name = `${formatFileName(file_name)}.pdf` ; 

        let mailOptions = {
            from: `<${process.env.DEFAULT_EMAIL}>`,
            to: to, 
            subject: subject,
            html,
            attachments: [
                {
                    filename: attach_file_name,
                    content: pdfBuffer, // Attach PDF as Buffer
                },
                {
                    filename: "logo1.png",
                    path: path.join(__dirname, "../constants/asset/logo1.png"),
                    cid: "logo", // Same as the "cid" in the img tag
                }
            ],
        };

        let info = await transporter.sendMail(mailOptions);
        if (info && info.response) {
            const statusCodeMatch = info.response.match(/\d{3}/); // Extract first 3-digit number
            if (statusCodeMatch) {
                return {
                    "status": statusCodeMatch[0], 
                    "message": info.response 
                }
            }   else {
                return {
                    "status": 400, 
                    "message": info.response
                }
            }
        } else {
            return {
                "status": 400, 
                "message": "Failed to send email"
            }
        }
    } catch (error) {
        return {
            "status": 400, 
            "message": error
        }
    }
}


module.exports = {
    generatePDF,
    sendEmail,
    renderHTML
}