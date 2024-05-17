const viewetr = require("../controllers/openETR");
const retrivepnr = require("../controllers/retrivePNR");
const counticket = require("../controllers/countTicket");
const { issuePCCHandler } = require("./issuePCCHandler");

/**
 * Handles the request to retrieve Electronic Ticket Records (ETR) and other related operations.
 * @param {string} session - Session token for authentication.
 * @param {Array<string>} pnrlists - List of Passenger Name Records (PNRs).
 * @param {string} bookpcc - PCC (Passenger Control Center) associated with the booking.
 * @returns {Promise<Array<Object>>} - Returns a promise that resolves to an array of Electronic Ticket Record (ETR) objects.
 */
const reqHandler = async (session, pnrlists, bookpcc, remark) => {
  const electronicTickRec = [];

  for (let i = 0; i < pnrlists.length; i++) {
    try {
      // Retrieve PNR (Passenger Name Record)
      const retrivePNR = await retrivepnr.RetrivePnr(session, pnrlists[i]);
      if (retrivePNR.status === "$ERROR$") {
        // console.log("Could not retrieve PNR");
        continue;
      }

      const issuepcc = retrivePNR.issuePCC;

      // Check if the PCC that issued the ticket is the same as the booking PCC
      if (issuepcc === bookpcc) {
        // Count how many tickets are on the PNR
        const nosOfTravellers = await counticket.CountTicket(session);
        const pnrObj = {
          PNR: pnrlists[i],
          ticketCount: nosOfTravellers.ticketCount,
        };

        console.log("Not Equal ticket count: ", pnrObj);

        // If the booking has been ticketed
        if (pnrObj.ticketCount > 0) {
          // View Electronic Ticket Records (ETR)
          for (
            let notrav = 2;
            notrav < nosOfTravellers.ticketCount + 2;
            notrav++
          ) {
            const etrResponse = await viewetr.ViewETR(
              session,
              notrav,
              bookpcc,
              remark
            );
            if (etrResponse !== "INVALID") {
              electronicTickRec.push(etrResponse);
            } else {
              electronicTickRec.push(etrResponse);
            }
          }
        } else {
          console.log("Not Ticketed Yet");
        }
      } else if (issuepcc !== bookpcc) {
        // console.log("ISSUE PCC NOT EQUAL TO BOOKING PCC");
        const issuingpcctktdata = await issuePCCHandler(
          session,
          pnrlists[i],
          issuepcc,
          bookpcc,
          remark
        );

        electronicTickRec.push(...issuingpcctktdata);
      } else if (issuepcc !== undefined) {
        console.log("ISSUE PCC IS UNDEFINED");
        const issuingpcctktdata = await issuePCCHandler(
          session,
          pnrlists[i],
          issuepcc,
          remark
        );
        electronicTickRec.push(...issuingpcctktdata);
      }
    } catch (error) {
      console.error("Error handling request:", error.message);
    }
  }

  return electronicTickRec;
};

module.exports = {
  reqHandler,
};
