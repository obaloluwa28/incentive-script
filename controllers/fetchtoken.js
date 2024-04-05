const { Session } = require("../models/SessionModel.jsx");

// Fetch Old Token
module.exports.fetchRecord = async (EPR) => {
  try {
    // Fetch the record based on the provided EPR
    const sessionRecord = await Session.findOne({
      attributes: ["token", "updated_at"], // Specify the attributes you want to retrieve
      where: { epr: EPR },
    });

    return { sessionRecord }; // Return an object containing sessionRecord
  } catch (error) {
    // Handle any errors that occur during the fetch process
    console.error("Error fetching record:", error.message);
    throw new Error("Error fetching record"); // Throw error to be caught by calling function
  }
};

// Update Token
module.exports.updateRecord = async (EPR, session) => {
  try {
    // Update the record with the provided session token where EPR matches
    const [numUpdatedRows] = await Session.update(
      { token: session },
      { where: { epr: EPR } }
    );

    if (numUpdatedRows === 1) {
      return true; // Return true if update is successful
    } else {
      throw new Error("User was not found"); // Throw error if user not found
    }
  } catch (err) {
    // Handle any errors that occur during the update process
    console.error("Error updating Token:", err.message);
    throw new Error("Error updating Token"); // Throw error to be caught by calling function
  }
};
