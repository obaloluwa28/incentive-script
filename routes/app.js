const express = require("express");
var cors = require('cors')

const Token = require("../models/Sessioncheck.js");
const createsession = require("../controllers/createSession")
const requesthandler = require("../controllers/reqHandler")
const listpnr = require("../controllers/listallPNR");
const emulatepcc = require("../controllers/emulatePCC")
const filterpcc = require("../controllers/filterPCC")
const ignore = require("../controllers/ignore")
const queuejump = require("../controllers/queueJump")
const FetchToken = require("../controllers/fetchtoken.js")
const Dateformat = require("../utils/dateFormat.js")
 
const router = express.Router();
router.use(cors())

// Entry Point Into the system
router.post("/sessioncreate", async (req, res) => {
    let filters, qjump
    let pnrlists = []
    let queue = '511'           // Queue To be pushed to
    let requestHandler
    let ignoredState = true
    let session
    let sessionStatus, creationDate
    const EPR = process.env.USER_Username;

    /**
    * 1. Check if session already existed, 
    * 2. if it exists
    * 3. fetch it,
    * 4. check if it has not expired, (max-6days)
    * 5. if it has not expired, Use the TokenID for your operations
    * 6. If it has expired, Create new session Token
    * 7. Save it by updating the record if it already exist
    * 8. Then use the token for your operations
    **/ 

    // let resObj = await FetchData (EPR)
    let resObj = await FetchToken.fetchRecord(EPR)

    sessionStatus = JSON.parse(JSON.stringify(resObj.sessionrecord))[0].token
    creationDate = JSON.parse(JSON.stringify(resObj.sessionrecord))[0].updatedAt

    // Function to check how many days away from now that the token was created 
    let dateDifference = Dateformat.DateFunction(creationDate)
    
    /**
    * if token is empty or if time of creation of token has expired because it's more than 6 days, 
    * then create a new Token and update the column 
    **/
    if(!sessionStatus || dateDifference >= 2){
        // Create Sabre Session  
        session = await createsession.CreateSession(req.body)
        let resObj = await FetchToken.UpdateRecord(EPR, session)
        console.log(resObj)
        console.log('New Token')
    }else{
        //Token is still valid, so fetch it
        let resObj = await FetchToken.fetchRecord(EPR)
        session = JSON.parse(JSON.stringify(resObj.sessionrecord))[0].token
        console.log('Old Token')
    }

    for(let i = 0; i < req.body.length; i++){
        let pcc = req.body[i].pcc
        
        // Emulate PCC
        let emulate = await emulatepcc.EmulatePCC(session, pcc)

        // Picks the length of remark in the List
        for(let j = 0; j < req.body[i].remark.length; j++){
            let remark = req.body[i].remark[j]
            await ignore.Ignore(session)
            // console.log(emulate)

            // Search for PNR on PCC where Remark equals Remark and Booking has been Ticketed
            if(emulate === true && ignoredState === true){
                filters = await filterpcc.FilterPCC(session, pcc, remark)
                // console.log(`my own ${filters}`)
                if(filters === true){
                    qjump = await queuejump.QueueJump(session, queue)
                    if(qjump === true){
                        pnrlists = await listpnr.ListallPNR(session, queue)

                        // If the PNR Array contains at least a PNR
                        if(pnrlists.length > 0){
                            requestHandler = await requesthandler.reqHandler(session, remark, pnrlists)
                        }
                    }
                }else{
                    console.log('Could Not Perform Filter')
                }
            } else{
                console.log('Error Occured while emulating')
            }
        }
        res.send({status: 200, message: 'request successful', response: {session, requestHandler} })
    }
});


// Entry Point Into the system
router.post("/flownticket", async (req, res) => {
    let {remark} = req.body

    // Create Sabre Session
    let session = await createsession.CreateSession(req.body)

    /***** 
        Loop into the PNRList for to extract each PNR, perform a Retrive
        PNR command on them, OPEN a WETR*2 on each of the PNR, extract the 
        content of the PNR ETR in form of an object, pad the object in an LIST
        and run through the PNRList until List is exhausted 
    *****/ 
   
    let requestHandler = await requesthandler.reqHandler(session, remark, req.body.pnr)

    res.send({status: 200, message: 'request successful', response: {session, requestHandler} })
});

// router.post("/sessioncreate", CreateSession);
 
module.exports = router;