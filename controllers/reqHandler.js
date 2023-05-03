const viewetr = require("../controllers/openETR");
const retrivepnr = require("../controllers/retrivePNR")
const counticket = require("../controllers/countTicket")

const reqHandler = async (session, remark, pnrlists) =>{
  const electronicTickRec = []
  let count = 0
  console.log(pnrlists)
  let pnrObj = {
    PNR: "",
    ticketCount: ''
  }

  for(let i = 0; i < pnrlists.length; i++){
    // Retrive PNR - (Passenger Name Record) 
    let retrivePNR = await retrivepnr.RetrivePnr(session, pnrlists[i])

    if(retrivePNR !== '$ERROR$'){
      // Count how many Tickets are on the PNR
      let nosOfTravellers = await counticket.CountTicket(session) 
      pnrObj = {
        PNR: pnrlists[i],
        ticketCount: nosOfTravellers
      }

      // Booking had been ticketed
      if(pnrObj.ticketCount > 0){
        // View  Run ETR - (Electronic Ticket Record Query) 
        for(let notrav = 2; notrav < nosOfTravellers+2; notrav++){
          let etrResponse = await viewetr.ViewETR(session, notrav)
          // console.log(etrResponse)
          if(etrResponse !== 'INVALID'){
            electronicTickRec.push(etrResponse)
          } else{
            electronicTickRec.push(etrResponse)
          }
        }
      }else(
        console.log('Not Ticketed Yet')
      )
    }else{
      console.log('Could not retrive PNR')
    }
  }

  return electronicTickRec
}

module.exports = {
  reqHandler
}
