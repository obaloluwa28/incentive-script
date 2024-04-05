const xmlparser = require("xml2json");
const axios = require("axios");
require("dotenv").config();

/**
 * Lists all PNRs from the specified queue in Sabre system.
 * @param {string} session - Session token for authentication.
 * @param {string} queue - Queue to list PNRs from.
 * @returns {Object} - Returns an object with status, message, and pnrList properties.
 */
const listallPNR = async (session, queue) => {
  try {
    let pnrList = [];
    const tokenString = session;
    let ListQueue = `Q/${queue}/L`;

    // Construct XML request data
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
         <Request Output="SDSXML" CDATA="true">
            <HostCommand>${ListQueue}</HostCommand>
         </Request>
      </SabreCommandLLSRQ>
   </soapenv:Body>
</soapenv:Envelope>`;

    var config = {
      method: "post",
      maxBodyLength: Infinity,
      url: process.env.PROD_API_URL,
      headers: {
        "Content-Type": "text/xml",
      },
      data: data,
    };

    // Make the API request
    await axios(config)
      .then((response) => {
        const jsonObject = xmlparser.toJson(response.data);
        const result =
          JSON.parse(jsonObject)?.["soap-env:Envelope"]?.["soap-env:Body"]?.[
            "SabreCommandLLSRS"
          ]?.["XML_Content"];

        let pnrarry = result.AIRAALQUEBNACC.QA002A;

        let isArr = Array.isArray(pnrarry);

        if (isArr) {
          pnrarry.forEach((items) => {
            pnrList.push(items.recordLocator);
          });
        } else {
          pnrList.push(pnrarry.recordLocator);
        }
      })
      .catch((error) => {
        console.error("Error listing PNRs:", error.message);
        throw new Error(`Error listing PNRs: ${error.message}`);
      });

    return {
      status: 200,
      message: "List PNRs successful!",
      pnrList,
    };
  } catch (error) {
    console.error("Error listing PNRs:", error.message);
    return {
      status: 400,
      message: `Error listing PNRs: ${error.message}`,
      pnrList: [],
    };
  }
};

module.exports = {
  listallPNR,
};
