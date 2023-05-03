let xmlparser = require('xml2json');
var axios = require('axios');


const ViewETR = async (session, notrav) =>{
  let finalObj = {}
  const tokenString = session
  const TicketRecord = `WETR*${notrav}`
  let statusPoint = 0;
  let tseg = 0;

  let data = `<?xml version="1.0" encoding="UTF-8"?>\r\n<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\r\n   <soapenv:Header>\r\n      <MessageHeader xmlns="http://www.ebxml.org/namespaces/messageHeader">\r\n         <From>\r\n            <PartyId type="urn:x12.org:IO5:01">www.sabreng.com</PartyId>\r\n         </From>\r\n         <To>\r\n            <PartyId type="urn:x12.org:IO5:01">https://webservices.cert.platform.sabre.com</PartyId>\r\n         </To>\r\n         <CPAId>WD4H</CPAId>\r\n         <ConversationId>api@sabreng.com</ConversationId>\r\n         <Service type="string">SabreCommandLLSRQ</Service>\r\n         <Action>SabreCommandLLSRQ</Action>\r\n         <MessageData>\r\n            <Timestamp>2023-02-09T11:49:00Z</Timestamp>\r\n            <TimeToLive>2023-02-96T11:49:00Z</TimeToLive>\r\n         </MessageData>\r\n      </MessageHeader>\r\n        <wsse:Security xmlns:wsse="http://schemas.xmlsoap.org/ws/2002/12/secext">\r\n            <wsse:BinarySecurityToken valueType="String" EncodingType="wsse:Base64Binary">${tokenString}</wsse:BinarySecurityToken>\r\n        </wsse:Security>\r\n   </soapenv:Header>\r\n   <soapenv:Body>\r\n      <SabreCommandLLSRQ EchoToken="String" TimeStamp="2001-12-17T09:30:47-05:00" Target="Production" Version="2003A.TsabreXML1.5.1" SequenceNmbr="1" PrimaryLangID="en-us" AltLangID="en-us" xmlns="http://webservices.sabre.com/sabreXML/2003/07" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\r\n         \r\n         <Request Output="SCREEN" CDATA="true">\r\n            <HostCommand>${TicketRecord}</HostCommand>\r\n         </Request>\r\n      </SabreCommandLLSRQ>\r\n   </soapenv:Body>\r\n</soapenv:Envelope>`;

  var config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: process.env.API_URL,
    headers: { 
      'Content-Type': 'text/xml'
    },
    data : data
  };

  function elementCount(arr, element){
    return arr.filter((currentElement) => currentElement == element).length;
  };

  await axios(config).then((response) => {
      const jsonObject = (xmlparser.toJson(response.data));
      
      const result = JSON.parse(jsonObject)?.["soap-env:Envelope"]?.["soap-env:Body"]?.["SabreCommandLLSRS"]?.["Response"]

      // Split or seperate result at every intersection of ' '
      let resultarray = result.split(' ')
  
      // Remover every excess ' ' from the array
      let newresarray = resultarray.filter((entry) => { 
        return entry.trim() != ''
      });
  
      // Open Flight Status
      let openstatusCount = elementCount(newresarray, 'OPEN\n')
      let statusObj = {
        legs : openstatusCount,
        status : 'OPEN'
      }

      // Used Flight Status
      let usedstatusCount = elementCount(newresarray, 'USED\n')
      let usedstatusObj = {
        legs : usedstatusCount,
        status : 'USED'
      }
  
      // Used Flight Status
      let rfndstatusCount = elementCount(newresarray, 'RFND\n')
      let rfndstatusObj = {
        legs : rfndstatusCount,
        status : 'REFUND'
      }

      // Used Flight Status
      let exchstatusCount = elementCount(newresarray, 'EXCH\n')
      let exchstatusObj = {
        legs : exchstatusCount,
        status : 'EXCHANGE'
      }

      // Used Flight Status
      let voidstatusCount = elementCount(newresarray, 'VOID\n')
      let voidstatusObj = {
        legs : voidstatusCount,
        status : 'VOID'
      }
  
      let statusArr = [statusObj, usedstatusObj, rfndstatusObj, exchstatusObj, voidstatusObj]

      // Count number of segment
      statusArr.map((ticket) =>(
        tseg = tseg + ticket.legs
      ))


      // Check status of a Ticket
      if(statusArr.some((newitem) => (
        newitem.legs === 1 && newitem.status === 'OPEN'   // a ticket with 1 leg and has not been flown
      )) === true){
        statusPoint = 0
      } else if(statusArr.some((newitem) => (
        newitem.legs === 2 && newitem.status === 'OPEN'   // a ticket with 1 leg and has not been flown
      )) === true){
        statusPoint = 0
      } else if(statusArr.some((newitem) => (
        newitem.legs === 3 && newitem.status === 'OPEN'   // a ticket with 1 leg and has not been flown
      )) === true){
        statusPoint = 0
      } else if(statusArr.some((newitem) => (
        newitem.legs === 2 && newitem.status === 'USED'
      )) === true){
        statusPoint = 1
      } else if(statusArr.some((newitem) => (
        newitem.legs === 2 && newitem.status === 'USED'
      )) === true){
        statusPoint = 1
      }else if(statusArr.some((newitem) => (
        newitem.legs === 2 && newitem.status === 'USED'
      )) === true){
        statusPoint = 1
      } else if(statusArr.some((newitem) => (
        (newitem.legs >= 1 && newitem.status >= 'VOID') || (newitem.legs >= 1 && newitem.status >= 'EXCHANGE') || (newitem.legs >= 1 && newitem.status >= 'REFUND')
      )) === true){
        statusPoint = 2
      }
  
      const pnr = newresarray.filter(word => word.includes('PNR'));
      let [passpnr, passtkt] = pnr[0].split('\n');
      passpnr =((passpnr).split(':'))[1]
      passtkt =((passtkt).split(':'))[1]
  
      const pcc = newresarray.filter(word => word.includes('PCC'));
      let [passissuepcc] = pcc[0].split('\n');
      passissuepcc =((passissuepcc).split(':'))[1]
  
      const issued = newresarray.filter(word => word.includes('ISSUED'));
      let [passissued] = issued[0].split('\n');
      passissued =((passissued).split(':'))[1]

  
      const iatanum = newresarray.filter(word => word.includes('IATA'));
      let [passiata, passname] = iatanum[0].split('\n');
      passiata =((passiata).split(':'))[1]
      passname =(((passname).split(':'))[1]).replace("/", " ")

  
      finalObj = {
        fligStatus: statusArr,
        passpnr,
        passtkt,
        passissuepcc,
        passissued,
        passiata,
        passname,
        tseg,
        tkstatus: statusPoint
      }
  })
  .catch(function (error) {
    if(error){
      // console.log("Error/Unticketed")
    }
  });
  return finalObj
}

module.exports = {
  ViewETR
}
