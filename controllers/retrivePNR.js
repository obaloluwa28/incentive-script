const xmlparser = require("xml2json");
const axios = require("axios");
// const IGN = require("../controllers/ignore")

/**
 * Retrieves PNR (Passenger Name Record) details from the Sabre system.
 * @param {string} session - Session token for authentication.
 * @param {string} pnr - PNR to retrieve details for.
 * @returns {Object} - Returns an object with status and issuePCC properties.
 */
const RetrivePnr = async (session, pnr) => {
  try {
    let reqstatus;
    const tokenString = session;
    let PNR = `*${pnr}`;

    //Ignore Command
    // await IGN.Ignore(session)

    // Construct XML request data
    let data = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
   <soapenv:Header>
      <MessageHeader xmlns="http://www.ebxml.org/namespaces/messageHeader">
         <From>
            <PartyId type="urn:x12.org:IO5:01">www.sabreng.com</PartyId>
         </From>
         <To>
            <PartyId type="urn:x12.org:IO5:01">https://webservices.cert.platform.sabre.com</PartyId>
         </To>
         <CPAId>WD4H</CPAId>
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
            <!-- <HostCommand>*OTZSOG</HostCommand> -->
            <HostCommand>${PNR}</HostCommand>
            <!-- <HostCommand>*NXZRSN</HostCommand> -->
         </Request>
      </SabreCommandLLSRQ>
   </soapenv:Body>
</soapenv:Envelope>`;

    let config = {
      method: "post",
      maxBodyLength: Infinity,
      url: process.env.PROD_API_URL,
      headers: {
        "Content-Type": "text/xml",
      },
      data: data,
    };

    // Make the API request
    const response = await axios(config);

    const jsonObject = xmlparser.toJson(response.data);
    const result =
      JSON.parse(jsonObject)?.["soap-env:Envelope"]?.["soap-env:Body"]?.[
        "SabreCommandLLSRS"
      ]?.["Response"];

    let resultarray = result.split(" ");
    let newresarray = resultarray.filter((entry) => entry.trim() != "");

    // Check if Booking PCC is equal to Issuing PCC
    let newArray = Object.values(newresarray).map((element) => {
      let issue;
      if (element.includes("PHONE")) {
        issue = JSON.stringify(element.split(/[\n]+/))
          .split(",")[0]
          .split("*")[0]
          .split("-")[2];
      } else {
        issue = "OBA";
      }
      return issue;
    });

    let issuePCC = newArray.find((element) => element != "OBA");

    if (newresarray[0].trim() === PNR.substring(1)) {
      reqstatus = {
        status: "$OK$",
        issuePCC,
      };
    } else {
      reqstatus = {
        status: "$FORMATERROR$",
        issuePCC: "",
      };
    }

    return reqstatus;
  } catch (error) {
    console.error("Error retrieving PNR:", error.message);
    return {
      status: "$ERROR$",
      issuePCC: "",
    };
  }
};

module.exports = {
  RetrivePnr,
};
