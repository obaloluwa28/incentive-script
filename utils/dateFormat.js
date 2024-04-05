module.exports.DateFunction = (creationDate) => {
  // Convert the specific time string to a Date object
  const specificDateTime = new Date(creationDate);

  // Get the current time
  const currentTime = new Date();

  // Calculate the difference in milliseconds between the current time and the specific time
  const timeDifferenceInMillis =
    currentTime.getTime() - specificDateTime.getTime();

  // Convert milliseconds to seconds
  const secondsPassed = Math.floor(timeDifferenceInMillis / 1000);

  return secondsPassed;
};
