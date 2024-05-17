const xmlparser = require("xml2json");
const axios = require("axios");

/**
 * Retrieves Electronic Ticket Record (ETR) details from the Sabre system.
 * @param {string} session - Session token for authentication.
 * @param {string} notrav - Notrav number associated with the ETR.
 * @param {string} bookpcc - PCC (Passenger Control Center) associated with the booking.
 * @returns {Object} - Returns an object containing ETR details.
 */
const ViewETR = async (session, notrav, bookpcc, remark) => {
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

    let resultarray = result?.split(" ");
    let newresarray = resultarray?.filter((entry) => entry.trim() != "");

    let statusArr = ["OPEN", "USED", "REFUND", "EXCHANGE", "VOID"].map(
      (status) => {
        return {
          legs: newresarray?.filter((item) => item.includes(status + "\n"))
            .length,
          status: status,
        };
      }
    );

    let tseg = statusArr?.reduce((total, current) => total + current.legs, 0);

    let statusPoint = 2;
    // if any of the legs is still OPEN make statuspoint = 0
    if (statusArr?.some((item) => item.legs >= 1 && item.status === "OPEN")) {
      statusPoint = 0;
    } else if (
      // if any of the legs is still USED make statuspoint = 0
      statusArr?.some((item) => item.legs >= 1 && item.status === "USED")
    ) {
      statusPoint = 1;
    } else {
      // REFUND, EXCHANGE, and VOID
      statusPoint = 2;
    }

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
