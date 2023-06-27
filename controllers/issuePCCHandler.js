const emulatepcc = require("./emulatePCC")
const retrivepnr = require("./retrivePNR")
const counticket = require("./countTicket")
const viewetr = require("./openETR")
const ignore = require("./ignore")


const issuePCCHandler = async (session, pnrlists, bookpcc) =>{
    let electronicTickRec = []
    await ignore.Ignore(session)

    let emulate = await emulatepcc.EmulatePCC(session, bookpcc)
        // console.log(emulate)
        // if(emulate !== undefined || emulate !== false){
        if(emulate === true){
            // Retrive the PNR
            let retrivePNR = await retrivepnr.RetrivePnr(session, pnrlists)
            
            // console.log(`Book PCC: ${bookpcc}`)
            if(retrivePNR.issuePCC === bookpcc){
                if(retrivePNR.status !== '$ERROR$'){

                    // Count how many Tickets are on the PNR
                    let nosOfTravellers = await counticket.CountTicket(session) 
                    pnrObj = {
                        PNR: pnrlists,
                        ticketCount: nosOfTravellers
                    }
    
                    // console.log(pnrObj)
        
                    // Booking had been ticketed
                    if(pnrObj.ticketCount > 0){
                    // View  Run ETR - (Electronic Ticket Record Query) 
                    for(let notrav = 2; notrav < nosOfTravellers+2; notrav++){
                        let etrResponse = await viewetr.ViewETR(session, notrav, bookpcc)
                        // console.log(etrResponse)
                        if(etrResponse !== 'INVALID'){
                            electronicTickRec.push(etrResponse)
                        } else{
                            electronicTickRec.push(etrResponse)
                        }
                    }
                    }else{
                    console.log('Not Ticketed Yet')
                    }
                }
                else{
                    console.log('Could not retrive PNR')
                }
            }
            else{
                console.log("PCC NOT EQUAL")
                // await issuePCCHandler(session, pnrlists[i], issuepcc)
            }
        }
        else{
            console.log('Cannot Emulate PCC/Not Allowed in This City')
        }
    return electronicTickRec
}

module.exports = {
    issuePCCHandler
}