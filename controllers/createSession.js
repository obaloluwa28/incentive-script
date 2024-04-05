const xmlparser = require("xml2json");
const axios = require("axios");

const createSession = async () => {
  try {
    const {
      USER_Password,
      USER_Domain,
      USER_Username,
      USER_IPCC,
      PROD_API_URL,
    } = process.env;

    // Check if required environment variables are defined
    if (
      !USER_Password ||
      !USER_Domain ||
      !USER_Username ||
      !USER_IPCC ||
      !PROD_API_URL
    ) {
      throw new Error(
        "One or more required environment variables are not defined."
      );
    }

    const data = `<SOAP-ENV:Envelope xmlns:SOAP-ENV="http://schemas.xmlsoap.org/soap/envelope/">\r\n    <SOAP-ENV:Header>\r\n        <MessageHeader xmlns="http://www.ebxml.org/namespaces/messageHeader">\r\n            <From>\r\n                <PartyId>Agency</PartyId>\r\n            </From>\r\n            <To>\r\n                <PartyId>SWS</PartyId>\r\n            </To>\r\n            <ConversationId>AF-training-Tadeshe</ConversationId>\r\n            <Action>SessionCreateRQ</Action>\r\n        </MessageHeader>\r\n        <Security xmlns="http://schemas.xmlsoap.org/ws/2002/12/secext">\r\n            <UsernameToken>\r\n                <Username>${USER_Username}</Username>\r\n                <Password>${USER_Password}</Password>\r\n                <Organization>${USER_IPCC}</Organization>\r\n                <Domain>${USER_Domain}</Domain>\r\n            </UsernameToken>\r\n        </Security>\r\n    </SOAP-ENV:Header>\r\n    <SOAP-ENV:Body>\r\n        <SessionCreateRQ Version="1.0.0" xmlns="http://www.opentravel.org/OTA/2002/11"/>\r\n    </SOAP-ENV:Body>\r\n</SOAP-ENV:Envelope>`;

    const config = {
      method: "post",
      maxBodyLength: Infinity,
      url: PROD_API_URL,
      headers: {
        "Content-Type": "text/xml",
      },
      data: data,
    };

    const response = await axios.request(config);

    if (!response || !response.data) {
      throw new Error("Unexpected response from the API.");
    }

    const jsonObject = xmlparser.toJson(response.data);
    const createdSession =
      JSON.parse(jsonObject)?.["soap-env:Envelope"]?.["soap-env:Header"]?.[
        "wsse:Security"
      ]?.["wsse:BinarySecurityToken"]?.["$t"];

    // Check if the result is undefined or null
    if (createdSession === undefined || createdSession === null) {
      throw new Error("Session token not found in the response.");
    }

    // Return the session token
    return {
      status: 200,
      message: "Session Created Successfully!",
      createdSession,
    };
  } catch (error) {
    // Handle errors
    console.error("Error creating session:", error.message);
    return null;
  }
};

module.exports = {
  createSession,
};
