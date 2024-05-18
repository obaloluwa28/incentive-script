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

      console.log("How may seconds has passed: ", dateDifference);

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

// Route to handle request
router.post("/sessioncreate", sessionMiddleware, async (req, res, next) => {
  try {
    const { session } = req;
    let pnrlists = [];
    let requestHandler = [];
    let queue = "511";

    for (let i = 0; i < req.body.length; i++) {
      console.log("index: ", i, "object: ", req.body[i]);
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
      status: 200,
      message: "Request successful",
      response: { session, requestHandler },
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

module.exports = router;
