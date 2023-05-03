const { Sequelize } = require('sequelize');
 
const db = new Sequelize('bookandwin', 'root', '', {
    host: "127.0.0.1",
    dialect: "mysql"
});

  //test db 
  db.authenticate().then(() => {
    console.log('Connection has been established successfully.');
  })
   .catch(err => {
   console.error('Unable to connect to the database:', err);
  });
 
module.exports = db;