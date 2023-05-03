const mysql = require("mysql");

const db = mysql.createConnection({
  user: "root",
  host: "localhost",
  port: "3306",
  password: "",
  database: "e-commerce",
});


// const db = mysql.createConnection({
//   user: "b51bce3014106e",
//   host: "us-cdbr-east-05.cleardb.net",
//   password: "d4ecd3ec",
//   database: "heroku_a36297842bbb580",
// });

// mysql://b51bce3014106e:d4ecd3ec@us-cdbr-east-05.cleardb.net/heroku_a36297842bbb580?reconnect=true

module.exports = db;
