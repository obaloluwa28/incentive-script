const xmlparser = require("xml2json");
const axios = require("axios");

/**
 * Retrieves Electronic Ticket Record (ETR) details from the Sabre system.
 * @param {string} session - Session token for authentication.
 * @param {string} notrav - Notrav number associated with the ETR.
 * @param {string} bookpcc - PCC (Passenger Control Center) associated with the booking.
 * @param {string} remark - Additional remark information.
 * @returns {Object} - Returns an object containing ETR details.
 */

// Flight status checker function
function evaluateStatus(fligStatus) {
  let statuspoint;

  let legsOpen = fligStatus
    ?.filter((f) => f.status === "OPEN")
    .map((f) => f.legs);
  let legsUsed = fligStatus
    ?.filter((f) => f.status === "USED")
    .map((f) => f.legs);
  let legsRefund = fligStatus
    ?.filter((f) => f.status === "REFUND")
    .map((f) => f.legs);
  let legsExchange = fligStatus
    ?.filter((f) => f.status === "EXCHANGE")
    .map((f) => f.legs);
  let legsVoid = fligStatus
    ?.filter((f) => f.status === "VOID")
    .map((f) => f.legs);

  // Rule 8: If all the legs are 0, then statuspoint equals 0
  if (fligStatus.every((f) => f.legs === 0)) {
    statuspoint = 0;
  }

  // Rule 1: If the "legs" of the object array equal to 1 and its "status" is "OPEN".
  if (legsOpen.includes(1)) {
    statuspoint = 0;
  }

  // Rule 2: If the "legs" of the object array equal to 1 and its "status" is "USED".
  if (legsUsed.includes(1)) {
    statuspoint = 1;
  }

  // Rule 3: If the "legs" of the object array is greater than 1 and its "status" is "OPEN"
  // while the "legs" of "status": "USED" is equal to 0.
  if (
    legsOpen.some((legs) => legs > 1) &&
    legsUsed.every((legs) => legs === 0)
  ) {
    statuspoint = 0;
  }

  // Rule 4: If the "legs" of the object array is greater than 1 and its "status" is "OPEN"
  // while the "legs" of "status": "USED" is greater than 0.
  if (legsOpen.some((legs) => legs > 1) && legsUsed.some((legs) => legs > 0)) {
    statuspoint = 1;
  }

  // Rule 5: If the "legs" of the object array is greater than 1 and its "status" is "USED"
  // while the "legs" of "status": "OPEN" is equal to 0.
  else if (
    legsUsed.some((legs) => legs > 1) &&
    legsOpen.every((legs) => legs === 0)
  ) {
    statuspoint = 1;
  }

  // Rule 6: If any of "legs" of "status": "REFUND", "EXCHANGE" and "VOID" is greater than 0,
  // regardless of "OPEN" or "USED".
  if (
    legsRefund.some((legs) => legs > 0) ||
    legsExchange.some((legs) => legs > 0) ||
    legsVoid.some((legs) => legs > 0)
  ) {
    statuspoint = 2;
  }

  return statuspoint;
}

const ViewETR = async (
  session,
  notrav,
  bookpcc,
  issuepcc,
  remark,
  agentsign
) => {
  try {
    const tokenString = session;
    const TicketRecord = `WETR*${notrav}`;

    const data = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
   <soapenv:Header>
      <MessageHeader xmlns="http://www.ebxml.org/namespaces/messageHeader">
         <From>
            <PartyId type="urn:x12.org:IO5:01">www.sabreng.com</PartyId>
         </From>
         <To>
            <PartyId type="urn:x12.org:IO5:01">https://webservices.cert.platform.sabre.com</PartyId>
         </To>
         <CPAId>${process.env.USER_IPCC}</CPAId>
         <ConversationId>api@sabreng.com</ConversationId>
         <Service type="string">SabreCommandLLSRQ</Service>
         <Action>SabreCommandLLSRQ</Action>
         <MessageData>
            <Timestamp>2023-02-09T11:49:00Z</Timestamp>
            <TimeToLive>2023-02-96T11:49:00Z</TimeToLive>
         </MessageData>
      </MessageHeader>
      <wsse:Security xmlns:wsse="http://schemas.xmlsoap.org/ws/2002/12/secext">
         <wsse:BinarySecurityToken valueType="String" EncodingType="wsse:Base64Binary">${tokenString}</wsse:BinarySecurityToken>
      </wsse:Security>
   </soapenv:Header>
   <soapenv:Body>
      <SabreCommandLLSRQ EchoToken="String" TimeStamp="2001-12-17T09:30:47-05:00" Target="Production" Version="2003A.TsabreXML1.5.1" SequenceNmbr="1" PrimaryLangID="en-us" AltLangID="en-us" xmlns="http://webservices.sabre.com/sabreXML/2003/07" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
         <Request Output="SCREEN" CDATA="true">
            <HostCommand>${TicketRecord}</HostCommand>
         </Request>
      </SabreCommandLLSRQ>
   </soapenv:Body>
</soapenv:Envelope>`;

    const config = {
      method: "post",
      maxBodyLength: Infinity,
      url: process.env.PROD_API_URL,
      headers: {
        "Content-Type": "text/xml",
      },
      data: data,
    };

    const response = await axios(config);

    const jsonObject = xmlparser.toJson(response.data);
    const result =
      JSON.parse(jsonObject)?.["soap-env:Envelope"]?.["soap-env:Body"]?.[
        "SabreCommandLLSRS"
      ]?.["Response"];

    const resultarray = result?.split(" ");
    const newresarray = resultarray?.filter((entry) => entry.trim() !== "");
    if (newresarray.includes("CITY")) {
      console.log("PCC not Issue PCC: ", newresarray);
    }

    const statusArr = ["OPEN", "USED", "REFUND", "EXCHANGE", "VOID"].map(
      (status) => {
        return {
          legs: newresarray?.filter((item) => item.includes(status + "\n"))
            .length,
          status: status,
        };
      }
    );

    const tseg = statusArr?.reduce((total, current) => total + current.legs, 0);
    const statusPoint = evaluateStatus(statusArr); // Calculate statusPoint based on the rules

    const pnr = newresarray?.find((word) => word.includes("PNR"));

    const [passpnr, passtkt] = pnr
      ?.split("\n")
      ?.map((str) => str.split(":")[1].trim());

    const pcc = newresarray?.find((word) => word.includes("PCC"));
    const passissuepcc = pcc?.split("\n")[0].split(":")[1].trim();

    const issued = newresarray?.find((word) => word.includes("ISSUED"));
    const passissued = issued?.split("\n")[0].split(":")[1].trim();

    const iatanum = newresarray?.find((word) => word.includes("IATA"));
    const [passiata, passname] = iatanum
      ?.split("\n")
      ?.map((str) => str.split(":")[1].trim().replace("/", " "));

    return {
      fligStatus: statusArr,
      passpnr,
      passtkt,
      passissuepcc,
      passbookpcc: bookpcc,
      passissued,
      promocode: remark?.substring(4),
      agentsign,
      passiata,
      passname,
      tseg,
      tkstatus: statusPoint,
    };
  } catch (error) {
    console.error("Error viewing ETR:", error.message);
    return {};
  }
};

module.exports = {
  ViewETR,
};
