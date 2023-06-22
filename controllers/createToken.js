
let xmlparser = require('xml2json');
let axios = require('axios');

const CreateToken = async () =>{
  let result;

  const Password = process.env.USER_Password;
  const Domain = process.env.USER_Domain;
  const Username = process.env.USER_Username;
  const IPCC = process.env.USER_IPCC;

  let data = `
  <SOAP-ENV:Envelope xmlns:SOAP-ENV="http://schemas.xmlsoap.org/soap/envelope/">\r\n
    <SOAP-ENV:Header>\r\n        
      <MessageHeader xmlns="http://www.ebxml.org/namespaces/messageHeader">\r\n            
        <From>\r\n                
          <PartyId>Agency</PartyId>\r\n            
        </From>\r\n            
        
        <To>\r\n                
          <PartyId>SWS</PartyId>\r\n            
        </To>\r\n            
        
        <ConversationId>AF-training-Tadeshe</ConversationId>\r\n            
        <Action>TokenCreateRQ</Action>\r\n        
      </MessageHeader>\r\n 

      <Security xmlns="http://schemas.xmlsoap.org/ws/2002/12/secext">\r\n         
        <UsernameToken>\r\n                
          <Username>${Username}</Username>\r\n                
          <Password>${Password}</Password>\r\n                
          <Organization>${IPCC}</Organization>\r\n                
          <Domain>${Domain}</Domain>\r\n            
        </UsernameToken>\r\n        
      </Security>\r\n    
    </SOAP-ENV:Header>\r\n  

    <SOAP-ENV:Body>\r\n        
      <TokenCreateRQ Version="1.0.0" xmlns="http://webservices.sabre.com"/>\r\n    
    </SOAP-ENV:Body>\r\n
  </SOAP-ENV:Envelope>`;

  let config = {
    method: 'post',
    maxBodyLength: Infinity,
    url: process.env.PROD_API_URL,
    headers: { 
      'Content-Type': 'text/xml', 
      'Cookie': `${process.env.COOKIES}`
    },
    data : data
  };

  await axios.request(config).then((response) => {
    let jsonObject = (xmlparser.toJson(response.data));
    result = JSON.parse(jsonObject)?.['soap-env:Envelope']?.['soap-env:Header']?.['wsse:Security']?.['wsse:BinarySecurityToken']?.['$t']
  })
  .catch((error) => {
    // console.log('Could not create Session');
  });
  
  // Return response
  return result
}

module.exports = {
  CreateToken
}