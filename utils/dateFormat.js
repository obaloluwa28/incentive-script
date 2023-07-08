module.exports.DateFunction = (creationDate) =>{
    // total milliseconds in one day

    let created_date = new Date(creationDate).getTime()
    //Number of milli-seconds in 1 hour
    var one_hour_ms = 1000 * 60 * 60 * 1;
    // console.log(one_hour_ms)

    let current_date = new Date().getTime(); 
    // console.log(current_date)

    let date_difference = current_date - created_date

    var res = Math.floor((date_difference / one_hour_ms)*60); 
    // console.log('Time in minuite', Math.floor((date_difference / one_hour_ms)*60))

    return res
}