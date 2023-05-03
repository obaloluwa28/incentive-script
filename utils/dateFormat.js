module.exports.DateFunction = (creationDate) =>{
    // total milliseconds in one day

    let created_date = new Date("04/30/2023").getTime()
    var one_day_ms = 1000 * 60 * 60 * 24;  
    let current_date = new Date().getTime(); 

    var res = Math.floor((current_date - created_date) / (one_day_ms)); 

    return res
}