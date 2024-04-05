const Transport = require('winston-transport');
const MySql = require('mysql2');
require('winston-mysql');


const {
    createLogger,
    transports,
    format
} = require('winston');

const Logger = createLogger({
    level: 'debug',
    format: format.json(),
    defaultMeta: { service: 'user-service' },
    transports: [
        new transports.File({
            filename: 'info.log',
            level: 'info',
            format: format.combine(format.timestamp(), format.json())
        }),
        new transports.File({
            filename: 'error.log',
            level: 'error',
            format: format.combine(format.timestamp(), format.json())
        }),
        new transports.Console({
            format: format.simple(),
        })
    ]
})

module.exports = {
    Logger
};


// module.exports = class MySQLTransport extends Transport {
//     constructor(options = {}) {
//         super(options);

//         this.name = 'MySQL';

//         //Please visit https://github.com/felixge/node-mysql#connection-options to get default options for mysql module
//         this.options = options || {};

//         // check parameters
//         if(!options.host){
//             throw new Error('The database host is required');
//         }
//         if(!options.user){
//             throw new Error('The database username is required');
//         }
//         if(!options.password){
//             throw new Error('The database password is required');
//         }
//         if(!options.database){
//             throw new Error('The database name is required');
//         }
//         if(!options.table){
//             throw new Error('The database table is required');
//         }

//         //check custom table fields - protect
//         if(!options.fields){
//             this.options.fields = {};
//             //use default names
//             this.fields = {
//                 level : 'level',
//                 meta: 'meta',
//                 message : 'message',
//                 timestamp: 'timestamp'
//             }

//         }else{
//             //use custom table field names
//             this.fields = {
//                 level : this.options.fields.level,
//                 meta: this.options.fields.meta,
//                 message : this.options.fields.message,
//                 timestamp: this.options.fields.timestamp
//             }
//         }

//         const connOpts = {
//             host: options.host,
//             user: options.user,
//             password: options.password,
//             database: options.database
//         }

//         this.pool = MySql.createPool(connOpts);
//     }

//     log(info, callback) {

//         // get log content
//         const { level, message, ...winstonMeta } = info;

//         process.nextTick(() => {
//             // protect
//             if (!callback) {
//                 callback = () => {};
//             }

//             this.pool.getConnection((err, connection) => {
//                 if (err) {
//                     // connect error
//                     return callback(err, null);
//                 }

//                 //set log object
//                 const log = {};
//                 log[this.fields.meta] = JSON.stringify(winstonMeta);
//                 log[this.fields.level] = level;
//                 log[this.fields.message] = message;
//                 log[this.fields.timestamp] = new Date();

//                 //Save the log
//                 connection.query(
//                     `INSERT INTO ${this.options.table} SET ?`,
//                     log,
//                     (err, results, fields) => {
//                         if(err){
//                             setImmediate(() => {
//                                 this.emit('error', err);
//                             });
//                             return callback(err, null);
//                         }
//                         //finished
//                         connection.release();
//                         setImmediate(() => {
//                             this.emit('logged', info);
//                         });

//                         callback(null, true);
//                     }
//                 );

//             });

//         });
//     }
// };