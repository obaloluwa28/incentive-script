const { Sequelize } = require('sequelize');
 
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
     dialect: 'mysql'
   }
);

  //test db 
  db.authenticate().then(() => {
    console.log('Connection has been established successfully.');
  })
   .catch(err => {
   console.error('Unable to connect to the database:', err);
  });
 
module.exports = db;