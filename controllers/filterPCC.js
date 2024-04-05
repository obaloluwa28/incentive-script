const xmlparser = require("xml2json");
const axios = require("axios");

/**
 * Filters PCC (Passenger Control Center) in Sabre system.
 * @param {string} session - Session token for authentication.
 * @param {string} bookpcc - PCC to be filtered.
 * @param {string} remark - Remark for filtering.
 * @returns {Object} - Returns an object with status, message, and isFiltered properties.
 */
const filterPCC = async (session, bookpcc, remark) => {
  try {
    const tokenString = session;
    const filterPCC = `QK/${bookpcc}¥RM-${remark}`;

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
            <Request Output="SCREEN" CDATA="true">
    <HostCommand>${filterPCC}</HostCommand>
                
  </Request>
        </SabreCommandLLSRQ>
    </soapenv:Body>
</soapenv:Envelope>`;

    // Configure request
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

    // Parse response data and check if filtering is successful
    const jsonObject = xmlparser.toJson(response.data);
    const result =
      JSON.parse(jsonObject)?.["soap-env:Envelope"]?.["soap-env:Body"]?.[
        "SabreCommandLLSRS"
      ]?.["Response"];

    const isFiltered = result.includes("OK - STARTED");

    return {
      status: 200,
      message: "Filter PCC successful!",
      isFiltered,
    };
  } catch (error) {
    // Handle errors
    console.error("Error filtering PCC:", error.message);
    return {
      status: 400,
      message: `Error filtering PCC: ${error.message}`,
      isFiltered: false,
    };
  }
};

module.exports = {
  filterPCC,
};
