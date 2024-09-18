const express = require("express");
const router = express.Router();
const { createSession } = require("../controllers/createSession");
const { reqHandler } = require("../controllers/reqHandler");
const { listallPNR } = require("../controllers/listallPNR");
const { emulatePCC } = require("../controllers/emulatePCC");
const { filterPCC } = require("../controllers/filterPCC");
const { ignore } = require("../controllers/ignore");
const { queueJump } = require("../controllers/queueJump");
const { deleteQueue } = require("../controllers/deleteQueue");
const { fetchRecord, updateRecord } = require("../controllers/fetchtoken");
const { DateFunction } = require("../utils/dateFormat");
const { Agents } = require("../models/Agents.jsx");
const { Points } = require("../models/PointsModel.jsx");

const parseDate = (dateString) => {
  // Convert the "03APR24" format to a valid date string like "03 Apr 2024"
  const day = dateString.slice(0, 2);
  const month = dateString.slice(2, 5);
  const year = `20${dateString.slice(5, 7)}`; // Assuming it's 2024, adjust as needed
  const formattedDateString = `${day} ${month} ${year}`;
  return new Date(formattedDateString);
};

// Middleware to handle session creation or fetch from database
const sessionMiddleware = async (req, res, next) => {
  try {
    const EPR = process.env.USER_Username;
    let session;

    // Fetch session from the database
    const databaseTokenResponse = await fetchRecord(EPR);
    const { sessionRecord } = databaseTokenResponse;

    if (sessionRecord) {
      const { token, updated_at } = sessionRecord;
      const dateDifference = DateFunction(updated_at);

      console.log(
        "How many days passed from the days: ",
        dateDifference / 604800
      );

      // console.log("How may seconds has passed: ", dateDifference);

      // Session is valid for 7days i.e 604800seconds NB: Check if the session is still valid and not expired
      if (token && dateDifference < 1800) {
        session = token;
      }
    }

    // If session is not fetched or expired, create a new one
    if (!session) {
      const newSessionResponse = await createSession();
      if (newSessionResponse.status === 200) {
        session = newSessionResponse.createdSession;
        await updateRecord(EPR, session); // Update session in the database
      }
    }

    req.session = session;
    next();
  } catch (error) {
    next(error);
  }
};

// regroup agency data
const groupPromoCodesByPcc = (data) => {
  const result = [];

  // Create a map to group promo codes by PCC
  const pccMap = data.reduce((map, item) => {
    const { pcc, promo_code } = item;

    if (!pcc) {
      return map; // Skip items with empty PCC
    }

    if (!map[pcc]) {
      map[pcc] = [];
    }

    map[pcc].push(`INC/${promo_code}`);
    return map;
  }, {});

  // Convert the map to the desired array format
  for (const [pcc, remark] of Object.entries(pccMap)) {
    result.push({ pcc, remark });
  }

  return result;
};

// Route to handle request
router.post("/sessioncreate", sessionMiddleware, async (req, res, next) => {
  try {
    const { session } = req;
    let pnrlists = [];
    let requestHandler = [];
    let queue = "511";

    for (let i = 0; i < req.body.length; i++) {
      // console.log("index: ", i, "object: ", req.body[i]);
      let bookpcc = req.body[i].pcc;
      let emulate = await emulatePCC(session, bookpcc);
      // console.log(emulate);

      if (emulate.isEmulated) {
        for (let j = 0; j < req.body[i].remark.length; j++) {
          let remark = req.body[i].remark[j];
          let ignored = await ignore(session);

          if (emulate.isEmulated && ignored.isIgnored) {
            let filters = await filterPCC(session, bookpcc, remark);

            if (filters.isFiltered) {
              let qjump = await queueJump(session, queue);

              if (qjump.isJumped) {
                let pnrListResult = await listallPNR(session, queue);
                pnrlists = pnrListResult.pnrList;

                // Handle request using reqHandler controller
                requestHandler = await reqHandler(
                  session,
                  pnrlists,
                  bookpcc,
                  remark
                );
              }
            }
          }
        }
      }
    }

    res.status(200).json({
      success: true,
      message: "Successfully",
      data: { session, requestHandler },
    });

    // Ignore
    await ignore(session);

    // Delete the Queue
    await deleteQueue(session, queue);
    console.log("Done");
  } catch (error) {
    next(error);
  }
});

router.get("/fetchtraveldata", async (req, res, next) => {
  try {
    const fetchedagencydata = await Agents.findAll();

    const grupedagencydata = groupPromoCodesByPcc(fetchedagencydata);
    res.status(200).json({
      success: true,
      message: "Successfully",
      data: grupedagencydata,
    });
  } catch (error) {
    console.error("Error Fetching Agents record: ", error);
    res.status(500).send("Internal Server Error");
  }
});

router.post("/storetraveldata", async (req, res) => {
  try {
    const currentDate = new Date();
    const twoMonthsAgo = new Date(
      currentDate.setMonth(currentDate.getMonth() - 2)
    );

    for (const ticket of req.body.requestHandler) {
      const {
        passtkt,
        passissuepcc,
        passbookpcc,
        passissued,
        promocode,
        agentsign,
        passiata,
        tseg,
        tkstatus,
        passpnr,
      } = ticket;

      // Ensure promocode is defined
      if (!promocode) {
        console.log("Promo code is missing for ticket:", passtkt);
        continue; // Skip to the next ticket
      }

      // Convert passissued to a Date object and filter out tickets older than 2 months
      const issuedDate = parseDate(passissued);
      if (issuedDate < twoMonthsAgo) {
        console.log(`Skipping ticket ${passtkt} as it's older than 2 months`);
        continue;
      }

      // Fetch the region_code from the Agents model based on the promo_code
      const agent = await Agents.findOne({
        where: { promo_code: promocode },
      });

      if (!agent) {
        console.log(`No agent found with promo_code: ${promocode}`);
        continue;
      }

      const region_code = agent.region_code;

      // Check if the ticket_number already exists in the Points model
      const existingPoint = await Points.findOne({
        where: { ticket_number: passtkt },
      });

      const pointData = {
        promo_code: promocode,
        issued_date: passissued,
        issuing_pcc: passissuepcc,
        booking_pcc: passbookpcc,
        iata_number: passiata,
        number_of_segment: tseg,
        agentsign,
        passpnr,
        ticket_status: tkstatus,
        region_code: region_code,
        updated_at: new Date(),
      };

      if (existingPoint) {
        // Update the existing record
        await Points.update(pointData, {
          where: { ticket_number: passtkt },
        });
        console.log(`Updated ticket: ${passtkt}`);
      } else {
        // Create a new record
        await Points.create({
          ...pointData,
          ticket_number: passtkt,
          created_at: new Date(),
        });
        console.log(`Created new ticket: ${passtkt}`);
      }
    }

    res.status(200).json({
      success: true,
      message: "Successfully Updated Points",
    });
  } catch (error) {
    console.error("Error processing tickets:", error);
    res.status(500).json({
      success: false,
      message: "An error occurred while processing tickets",
      error: error.message,
    });
  }
});

module.exports = router;
