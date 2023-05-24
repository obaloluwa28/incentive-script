const Token = require("../models/Sessioncheck.js");

//Fetch Old Token
module.exports.fetchRecord = async(EPR) => {
  let responseObject = {}
  try {
      const sessionrecord = await Token.findAll({
        attributes:['token','updatedAt'],
        where: {
          epr: EPR
        }
      });

      responseObject = {
          status: 200,
          message: 'successful',
          sessionrecord
      }   

      return responseObject
  } catch (error) {
      // console.log(error);
  }
}

//Update Token

module.exports.UpdateRecord = async (EPR, session) => {
  // console.log(session)
  // console.log(EPR)
  let updatedResp = {}

  // Create a Product
  const updatedrecord = {
    token: session,
    updatedAt: new Date()
  };

  // console.log(updatedrecord)

  Token.update(updatedrecord, {
    where: { epr: EPR }
  })
  .then(num => {
      if (num == 1) {
        updatedResp = {
          status: 200,
          message: "User was updated successfully."
        };
      } else {
        updatedResp = {
          status: 201,
          message: "Cannot update Token. Maybe User was not found!"
        };
      }

      return updatedResp
  })
  .catch(err => {
    // console.log("Error updating Token")
  });
}
