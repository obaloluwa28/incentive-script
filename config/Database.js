// import Sequelize from 'sequelize';
const { Sequelize } = require('sequelize');
const { mysql2 } = require('mysql2');

if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}
 
// const db = new Sequelize('bookandwin', 'root', '', {
//     host: "127.0.0.1",
//     dialect: "mysql"
// });

const db = new Sequelize(
  process.env.DATABASE_NAME,
  process.env.USER_NAME,
  process.env.PASSWORD,
   {
     host: process.env.HOST_NAME,
     dialect: 'mysql',
     dialectModule: mysql2
   }
);

// const db = new Sequelize(
//   'beqzc9livry8bgvag6cg',
//   'udbw2v8qsvc6zebj',
//   'IWybvhG7g6L5T1UbN4Y4',
//    {
//      host: 'beqzc9livry8bgvag6cg-mysql.services.clever-cloud.com',
//      dialect: 'mysql'
//    }
// );

  //test db 
  db.authenticate().then(() => {
    // console.log('Connection has been established successfully.');
  })
   .catch(err => {
  //  console.error('Unable to connect to the database:', err);
  });
 
module.exports = db;