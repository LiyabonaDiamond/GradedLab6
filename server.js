//Importing modules
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

// allows us to read form data
app.use(express.urlencoded({ extended: true }));

// serve css + html files from folder
app.use(express.static(__dirname));

//LOADING HTML FORM
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "protectaccess.html"));
});

//HANDLES FORM SUBMISSION
app.post("/protectaccess", (req, res) => {
    let name = req.body.name;
    let password = req.body.pw;
    let id = req.body.IDnumber;

    let valid = true;

    //NAME VALIDATION
    if (!name || name.trim() === "" || /^\d+$/.test(name)) {
        valid = false;
    }

    
    //PASSWORD VALIDATION
    //must be at least 10 chars + letters + numbers
    let pwRegex = /^(?=.*[A-Za-z])(?=.*\d).+$/;    
    if (!pwRegex.test(password)) {
        valid = false;
    }

    //ID VALIDATION
    // no dots allowed
    if (/\./.test(id)) {
        valid = false;
    }

    // only digits and dashes allowed
    if (!/^[\d-]+$/.test(id)) {
        valid = false;
    }

    // removes dashes
    let cleanID = id.replace(/-/g, "");

    // must be exactly 12 digits
    if (!/^\d{12}$/.test(cleanID)) {
        valid = false;
    }

    
    //MASK PASSWORD
    let maskedPw = "*".repeat(password.length);

   
    //FINAL OUTPUT FORMAT
    let result = valid
    ? `Successful\n${name}, ${maskedPw}, ${cleanID}`
    : `Access Denied Invalid Data\n${name}, ${maskedPw}, ${cleanID}`;

   
    //FILE HANDLING 
    // write result to txt file
    fs.writeFileSync("accessresults.txt", result);

    // read BOTH files 
    let htmlContent = fs.readFileSync("protectaccess.html", "utf-8");
    let txtContent = fs.readFileSync("accessresults.txt", "utf-8");

   
    //OUTPUT TO BROWSER 
    res.send(`
        <body style="background-color:blue; color:white; font-family:Arial;">
            ${htmlContent}
            <hr>
            <pre>${txtContent}</pre>
        </body>
    `);
});


//START SERVER
app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});