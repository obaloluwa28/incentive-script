// import Sequelize from 'sequelize';
const { Sequelize } = require("sequelize");
const { mysql2 } = require("mysql2");

if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const db = new Sequelize(
  process.env.DATABASE_NAME,
  process.env.USER_NAME,
  process.env.PASSWORD,
  {
    host: process.env.HOST_NAME,
    dialect: "mysql",
    dialectModule: mysql2,
  }
);

//test db
db.authenticate()
  .then(() => {
    // console.log('Connection has been established successfully.');
  })
  .catch((err) => {
    //  console.error('Unable to connect to the database:', err);
  });

module.exports = db;
