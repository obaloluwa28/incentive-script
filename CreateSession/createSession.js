let xmlparser = require('xml2json');
let axios = require('axios');

const Password = 'WS708343';
const Domain = 'default';
const Username = '937182';
const IPCC = 'WD4H';

let data = `<SOAP-ENV:Envelope xmlns:SOAP-ENV="http://schemas.xmlsoap.org/soap/envelope/">\r\n    <SOAP-ENV:Header>\r\n        <MessageHeader xmlns="http://www.ebxml.org/namespaces/messageHeader">\r\n            <From>\r\n                <PartyId>Agency</PartyId>\r\n            </From>\r\n            <To>\r\n                <PartyId>SWS</PartyId>\r\n            </To>\r\n            <ConversationId>AF-training-Tadeshe</ConversationId>\r\n            <Action>SessionCreateRQ</Action>\r\n        </MessageHeader>\r\n        <Security xmlns="http://schemas.xmlsoap.org/ws/2002/12/secext">\r\n            <UsernameToken>\r\n                <Username>${Username}</Username>\r\n                <Password>${Password}</Password>\r\n                <Organization>${IPCC}</Organization>\r\n                <Domain>${Domain}</Domain>\r\n            </UsernameToken>\r\n        </Security>\r\n    </SOAP-ENV:Header>\r\n    <SOAP-ENV:Body>\r\n        <SessionCreateRQ Version="1.0.0" xmlns="http://www.opentravel.org/OTA/2002/11"/>\r\n    </SOAP-ENV:Body>\r\n</SOAP-ENV:Envelope>`;

let config = {
  method: 'post',
  maxBodyLength: Infinity,
  url: process.env.API_URL,
  headers: { 
    'Content-Type': 'text/xml'
  },
  data : data
};

axios.request(config)
.then((response) => {
    const jsonObject = (xmlparser.toJson(response.data));
    const result = JSON.parse(jsonObject)?.['soap-env:Envelope']?.['soap-env:Header']?.['wsse:Security']?.['wsse:BinarySecurityToken']?.['$t']

    console.log(result)
})
.catch((error) => {
  // console.log(error);
});
