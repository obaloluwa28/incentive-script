var axios = require('axios');


const Ignore = async (session) =>{
    const tokenString = session
    let ignoredstatus = false

    let data = `<?xml version="1.0" encoding="UTF-8"?>\r\n<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\r\n   <soapenv:Header>\r\n      <MessageHeader xmlns="http://www.ebxml.org/namespaces/messageHeader">\r\n         <From>\r\n            <PartyId type="urn:x12.org:IO5:01">www.sabreng.com</PartyId>\r\n         </From>\r\n         <To>\r\n            <PartyId type="urn:x12.org:IO5:01">https://webservices.cert.platform.sabre.com</PartyId>\r\n         </To>\r\n         <CPAId>WD4H</CPAId>\r\n         <ConversationId>api@sabreng.com</ConversationId>\r\n         <Service type="string">SabreCommandLLSRQ</Service>\r\n         <Action>SabreCommandLLSRQ</Action>\r\n         <MessageData>\r\n            <Timestamp>2023-02-09T11:49:00Z</Timestamp>\r\n            <TimeToLive>2023-02-96T11:49:00Z</TimeToLive>\r\n         </MessageData>\r\n      </MessageHeader>\r\n        <wsse:Security xmlns:wsse="http://schemas.xmlsoap.org/ws/2002/12/secext">\r\n            <wsse:BinarySecurityToken valueType="String" EncodingType="wsse:Base64Binary">${tokenString}</wsse:BinarySecurityToken>\r\n        </wsse:Security>\r\n   </soapenv:Header>\r\n   <soapenv:Body>\r\n      <SabreCommandLLSRQ EchoToken="String" TimeStamp="2001-12-17T09:30:47-05:00" Target="Production" Version="2003A.TsabreXML1.5.1" SequenceNmbr="1" PrimaryLangID="en-us" AltLangID="en-us" xmlns="http://webservices.sabre.com/sabreXML/2003/07" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\r\n         \r\n         <Request Output="SCREEN" CDATA="false">\r\n    <HostCommand>I</HostCommand>\r\n         </Request>\r\n\r\n      </SabreCommandLLSRQ>\r\n   </soapenv:Body>\r\n</soapenv:Envelope>`;

    let config = {
        method: 'post',
        maxBodyLength: Infinity,
        url: process.env.PROD_API_URL,
        headers: { 
            'Content-Type': 'text/xml'
        },
        data : data
    };

    axios.request(config)
    .then((response) => {
        // console.log(JSON.stringify(response.data));
        // console.log('Ignored');
        ignoredstatus = true
        return ignoredstatus
    })
    .catch((error) => {
        // console.log("I ran into error");
        ignoredstatus = false
    });
}

module.exports = {
    Ignore
}