let xmlparser = require('xml2json');
var axios = require('axios');
// const IGN = require("../controllers/ignore")

const RetrivePnr = async (session, pnr) =>{
  let reqstatus
  const tokenString = session
  let PNR = `*${pnr}`

  //Ignore Command
  // await IGN.Ignore(session)


  let data = `<?xml version="1.0" encoding="UTF-8"?>\r\n<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\r\n   <soapenv:Header>\r\n      <MessageHeader xmlns="http://www.ebxml.org/namespaces/messageHeader">\r\n         <From>\r\n            <PartyId type="urn:x12.org:IO5:01">www.sabreng.com</PartyId>\r\n         </From>\r\n         <To>\r\n            <PartyId type="urn:x12.org:IO5:01">https://webservices.cert.platform.sabre.com</PartyId>\r\n         </To>\r\n         <CPAId>WD4H</CPAId>\r\n         <ConversationId>api@sabreng.com</ConversationId>\r\n         <Service type="string">SabreCommandLLSRQ</Service>\r\n         <Action>SabreCommandLLSRQ</Action>\r\n         <MessageData>\r\n            <Timestamp>2023-02-09T11:49:00Z</Timestamp>\r\n            <TimeToLive>2023-02-96T11:49:00Z</TimeToLive>\r\n         </MessageData>\r\n      </MessageHeader>\r\n        <wsse:Security xmlns:wsse="http://schemas.xmlsoap.org/ws/2002/12/secext">\r\n            <wsse:BinarySecurityToken valueType="String" EncodingType="wsse:Base64Binary">${tokenString}</wsse:BinarySecurityToken>\r\n        </wsse:Security>\r\n   </soapenv:Header>\r\n   <soapenv:Body>\r\n      <SabreCommandLLSRQ EchoToken="String" TimeStamp="2001-12-17T09:30:47-05:00" Target="Production" Version="2003A.TsabreXML1.5.1" SequenceNmbr="1" PrimaryLangID="en-us" AltLangID="en-us" xmlns="http://webservices.sabre.com/sabreXML/2003/07" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\r\n         \r\n         <Request Output="SCREEN" CDATA="true">\r\n            <!-- <HostCommand>*OTZSOG</HostCommand> -->\r\n            <HostCommand>${PNR}</HostCommand>\r\n            <!-- <HostCommand>*NXZRSN</HostCommand> -->\r\n\r\n         </Request>\r\n      </SabreCommandLLSRQ>\r\n   </soapenv:Body>\r\n</soapenv:Envelope>`;


  var config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: process.env.PROD_API_URL,
    headers: { 
      'Content-Type': 'text/xml'
    },
    data : data
  };

  await axios(config).then((response) => {
      const jsonObject = (xmlparser.toJson(response.data));
      const result = JSON.parse(jsonObject)?.["soap-env:Envelope"]?.["soap-env:Body"]?.["SabreCommandLLSRS"]?.["Response"]
  
      let resultarray = result.split(' ')
      let newresarray = resultarray.filter((entry) => { 
        return entry.trim() != ''
      });

      if(newresarray[0].trim() === PNR.substring(1)){
        reqstatus = '$OK$'
      } else{
        reqstatus = '$FORMATERROR$'
      }
  })
  .catch(function (error) {
    reqstatus = '$ERROR$'
  });

  return reqstatus
}

module.exports = {
  RetrivePnr
}

