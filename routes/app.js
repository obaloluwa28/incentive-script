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
const deleteQueue = require("../controllers/deleteQueue")
 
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
    // console.log(dateDifference)
    
    /**
    * if token is empty or if time of creation of token has expired because it's more than 6 days, 
    * then create a new Token and update the column 
    **/
    if(!sessionStatus || dateDifference >= 0){
        // Create Sabre Session  
        session = await createsession.CreateSession()
        await FetchToken.UpdateRecord(EPR, session)
    }else{
        //Token is still valid, so fetch it
        let resObj = await FetchToken.fetchRecord(EPR)
        session = JSON.parse(JSON.stringify(resObj.sessionrecord))[0].token
    }

    for(let i = 0; i < req.body.length; i++){
        let pcc = req.body[i].pcc
        
        // Emulate PCC
        let emulate = await emulatepcc.EmulatePCC(session, pcc)

        if(emulate !== undefined){
            // Picks the length of remark in the List
            for(let j = 0; j < req.body[i].remark.length; j++){
                let remark = req.body[i].remark[j]
                // console.log('I got here')
                await ignore.Ignore(session)

                // Search for PNR on PCC where Remark equals Remark and Booking has been Ticketed
                if(emulate === true && ignoredState === true){
                    // console.log('watsup')
                    filters = await filterpcc.FilterPCC(session, pcc, remark)
                    // console.log(filters)
                    if(filters === true){
                        qjump = await queuejump.QueueJump(session, queue)
                        // console.log(`Ola: ${qjump}`)
                        if(qjump === true){
                            pnrlists = await listpnr.ListallPNR(session, queue)
                            console.log(pnrlists)
                            // If the PNR Array contains at least a PNR
                            if(pnrlists.length > 0){
                                requestHandler = await requesthandler.reqHandler(session, pnrlists)
                            }
                        }
                    }else{
                        // console.log('Could Not Perform Filter')
                    }
                } else{
                    // console.log('Error Occured while emulating')
                }
            }
        }
        else{
            console.log('Cannot Emulate PCC')
        }
            
        res.send({status: 200, message: 'request successful', response: {session, requestHandler} })
    }

    // Ignore
    await ignore.Ignore(session)
    
    // Delete The Queue
    await deleteQueue.DeleteQueue(session, queue)
    // console.log(deleteResponse)

    await ignore.Ignore(session)

    console.log('Done')
});
 
module.exports = router;