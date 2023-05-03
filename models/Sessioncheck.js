const { Sequelize } = require("sequelize");
const db = require("../config/Database.js");
 
const { DataTypes } = Sequelize;
 
const Session = db.define('session',{
    sid:{
        type: DataTypes.INTEGER
    },
    epr:{
        type: DataTypes.STRING
    },
    token:{
        type: DataTypes.TEXT
    },
    created_at:{
        type: DataTypes.DATE
    }
},{
    freezeTableName:true
});
 
(async () => {
    await db.sync();
})();
 
module.exports = Session;