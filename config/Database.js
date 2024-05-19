const { Sequelize } = require("sequelize");
const mysql2 = require("mysql2");

if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const env = process.env.NODE_ENV || "development";
const config = require("./config")[env];

const db = new Sequelize(config.database, config.username, config.password, {
  host: config.host,
  port: config.port,
  dialect: config.dialect,
  dialectModule: mysql2,
});

// Test db connection
db.authenticate()
  .then(() => {
    console.log("Connection has been established successfully.");
  })
  .catch((err) => {
    console.error("Unable to connect to the database:", err);
  });

module.exports = db;
