const counticket = require("./countTicket");
const viewetr = require("./openETR");
const { ignore } = require("./ignore");
const { emulatePCC } = require("./emulatePCC");
const { RetrivePnr } = require("./retrivePNR");

const issuePCCHandler = async (
  session,
  pnrlists,
  issuepcc,
  bookpcc,
  remark
) => {
  let electronicTickRec = [];
  let ignored = await ignore(session);

  let emulate = await emulatePCC(session, issuepcc);

  // if(emulate !== undefined || emulate !== false){
  if (emulate.isEmulated) {
    // Retrive the PNR
    let retrivePNR = await RetrivePnr(session, pnrlists);

    if (retrivePNR.issuePCC === issuepcc) {
      if (retrivePNR.status !== "$ERROR$") {
        // Count how many Tickets are on the PNR
        let nosOfTravellers = await counticket.CountTicket(session);
        pnrObj = {
          PNR: pnrlists,
          ticketCount: nosOfTravellers.ticketCount,
          agentSign: nosOfTravellers.agentSign,
        };

        // Booking had been ticketed
        console.log("Not Equal Issue & Booking: ", pnrObj);
        if (pnrObj.ticketCount > 0) {
          // View  Run ETR - (Electronic Ticket Record Query)
          for (
            let notrav = 2;
            notrav < nosOfTravellers.ticketCount + 2;
            notrav++
          ) {
            var agentsign = pnrObj.agentSign;

            let etrResponse = await viewetr.ViewETR(
              session,
              notrav,
              bookpcc,
              issuepcc,
              remark,
              agentsign
            );
            // console.log("etrResponse", etrResponse);
            if (etrResponse !== "INVALID") {
              electronicTickRec.push(etrResponse);
            } else {
              electronicTickRec.push(etrResponse);
            }
          }
        } else {
          console.log("PNR Not Ticketed Yet");
        }
      } else {
        console.log("Could not retrive PNR");
      }
    } else {
      console.log("PCC NOT EQUAL");
      // await issuePCCHandler(session, pnrlists[i], issuepcc)
    }
  } else {
    console.log("Cannot Emulate PCC/Not Allowed in This City");
  }
  return electronicTickRec;
};

module.exports = {
  issuePCCHandler,
};
