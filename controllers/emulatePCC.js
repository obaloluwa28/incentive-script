const xmlparser = require("xml2json");
const axios = require("axios");
const { ignore } = require("./ignore");

/**
 * Emulates PCC (Passenger Control Center) in Sabre system.
 * @param {string} session - Session token for authentication.
 * @param {string} bookpcc - PCC to be emulated.
 * @returns {Object} - Returns an object with status, message, and isEmulated properties.
 */
const emulatePCC = async (session, bookpcc) => {
  const tokenString = session;
  const emulatePCC = `AAA${bookpcc}`;

  let ignored = await ignore(session);

  if (ignored.isIgnored === true) {
    try {
      const data = `<?xml version="1.0" encoding="UTF-8"?>\r\n<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\r\n   <soapenv:Header>\r\n      <MessageHeader xmlns="http://www.ebxml.org/namespaces/messageHeader">\r\n         <From>\r\n            <PartyId type="urn:x12.org:IO5:01">www.sabreng.com</PartyId>\r\n         </From>\r\n         <To>\r\n            <PartyId type="urn:x12.org:IO5:01">https://webservices.cert.platform.sabre.com</PartyId>\r\n         </To>\r\n         <CPAId>${process.env.USER_IPCC}</CPAId>\r\n         <ConversationId>api@sabreng.com</ConversationId>\r\n         <Service type="string">SabreCommandLLSRQ</Service>\r\n         <Action>SabreCommandLLSRQ</Action>\r\n         <MessageData>\r\n            <Timestamp>2023-02-09T11:49:00Z</Timestamp>\r\n            <TimeToLive>2023-02-96T11:49:00Z</TimeToLive>\r\n         </MessageData>\r\n      </MessageHeader>\r\n        <wsse:Security xmlns:wsse="http://schemas.xmlsoap.org/ws/2002/12/secext">\r\n            <wsse:BinarySecurityToken valueType="String" EncodingType="wsse:Base64Binary">${tokenString}</wsse:BinarySecurityToken>\r\n        </wsse:Security>\r\n   </soapenv:Header>\r\n   <soapenv:Body>\r\n      <SabreCommandLLSRQ EchoToken="String" TimeStamp="2001-12-17T09:30:47-05:00" Target="Production" Version="2003A.TsabreXML1.5.1" SequenceNmbr="1" PrimaryLangID="en-us" AltLangID="en-us" xmlns="http://webservices.sabre.com/sabreXML/2003/07" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\r\n         <Request Output="SCREEN" CDATA="false">\r\n        <HostCommand>${emulatePCC}</HostCommand>\r\n           </Request>\r\n\r\n      </SabreCommandLLSRQ>\r\n   </soapenv:Body>\r\n</soapenv:Envelope>`;

      const config = {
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

      // Parse response data and check if emulation is successful
      const jsonObject = xmlparser.toJson(response.data);
      const result =
        JSON.parse(jsonObject)?.["soap-env:Envelope"]?.["soap-env:Body"]?.[
          "SabreCommandLLSRS"
        ]?.["Response"];

      const isEmulated = result.includes("NO MESSAGE");

      return {
        status: 200,
        message: "Emulate PCC successful!",
        isEmulated: isEmulated,
      };
    } catch (error) {
      console.error("Error emulating PCC:", error.message);
      return {
        status: 400,
        message: `Error emulating PCC: ${error.message}`,
        isEmulated: false,
      };
    }
  }
};

module.exports = {
  emulatePCC,
};
