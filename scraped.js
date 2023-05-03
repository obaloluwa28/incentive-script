{
    [
        {
            pnr: 'NXZRSN',
            iata: '59211110',
            issued_date: '20FEB23',
            tkt_number: '0711230948454',
            pcc: 'A0UC',
            fopay: 'CASH',
            CPN: [1, 2],
            ALine: {
                leg1: 'ET', 
                leg2: 'ET'
            },
            FLT_number: {
                leg1: '900', 
                leg2: '700'
            },
            BRDOFF: {
                leg1: 'LOSADD',
                leg2: 'ADDLHR'
            },
            date: {
                leg1: '28MAR',
                leg2: '28MAR'
            },
            time: {
                leg1: '140P',                // 14:00pm
                leg2: '1245A'                // 12:45am
            },
            status: {
                leg1: 'OPEN',
                leg2: 'OPEN'
            }
        },
    ].map((item, index) => (
        <span key={index}>{item.type}</span>
    ))
}