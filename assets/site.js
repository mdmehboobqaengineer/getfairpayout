
const $=id=>document.getElementById(id);
const fmt=(n,c='£')=>c+n.toLocaleString('en-GB',{maximumFractionDigits:n%1?2:0,minimumFractionDigits:n%1?2:0});
function setResult(id,amount,note){const a=$(id+'Amount'),n=$(id+'Note');if(a)a.textContent=amount;if(n)n.innerHTML=note;}
/* Flight checker */
function flightCalc(){
  if(!$('fRule'))return;
  const rule=$('fRule').value,event=$('fEvent').value,band=+$('fBand').value,cause=$('fCause').value;
  const delay=Math.max(0,parseFloat($('fDelay').value||0)),pax=Math.max(1,parseInt($('fPax').value||1));
  const reroute=$('fReroute')?$('fReroute').value:'accepted';
  const notice=$('fNotice')?$('fNotice').value:'short';
  const cur=rule==='UK'?'£':'€';
  const table=rule==='UK'?[220,350,520]:[250,400,600];
  let per=table[band],msg='';
  if(cause==='extraordinary'&&event!=='denied'){
    setResult('f',cur+'0 fixed compensation','Extraordinary circumstances outside the airline’s control (for example severe weather or air-traffic restrictions) usually remove fixed compensation. You may still have rights to care, rebooking or a refund. Ask the airline for specific evidence for your flight.');
    return;
  }
  if(event==='delay'){
    if(delay<3){setResult('f',cur+'0','Fixed compensation normally needs arrival at your final destination 3+ hours late. Keep receipts: care, rebooking or refund rights can still apply on long waits.');return;}
    if(band===2&&delay<4)per=per/2;
    msg=`Arrival ${delay} hours late, ${['up to 1,500 km','1,500–3,500 km','over 3,500 km'][band]}. ${band===2&&delay<4?'Long-haul 3–4 hour delay can be reduced by 50%. ':''}Claim from the operating airline first — it is free and you keep 100%.`;
  }else if(event==='cancel'){
    if(notice==='long'){setResult('f',cur+'0 fixed compensation','If the airline told you 14+ days before departure, fixed cancellation compensation normally does not apply. You should still be offered rebooking or a refund.');return;}
    const limit=[2,3,4][band];
    if(reroute==='accepted'&&delay<=limit)per=per/2;
    msg=`Cancellation with ${notice==='mid'?'7–14 days':'under 7 days'} notice. ${reroute==='accepted'?`Replacement flight arriving within ${limit} hours of the original can reduce compensation by 50%, and if it also departed close to the original time (${notice==='mid'?'no more than 2 hours earlier':'no more than 1 hour earlier'}), fixed compensation may not be due at all — check both times.`:'No suitable rebooking accepted: claim the full band.'} Refund/rebooking rights apply either way.`;
  }else{
    msg='Denied boarding against your will (for example overbooking) normally pays the full distance band, plus rebooking or refund and care. Volunteering your seat for a voucher is different — check what you signed.';
  }
  const fd=$('fDate')&&$('fDate').value?new Date($('fDate').value+'T00:00:00'):null;
  if(fd&&!isNaN(fd)){const yrs=(Date.now()-fd.getTime())/(365.25*864e5);
    msg+=yrs>6?' Warning: this flight was over 6 years ago — UK court deadlines (commonly 6 years in England and Wales) may already have passed; EU deadlines vary by country. Check urgently before relying on this.':` Flight was ${yrs<0?'in the future':Math.max(0,Math.round(yrs*12))+' months ago'}. Claim soon: UK deadlines are commonly 6 years (England and Wales), EU deadlines vary by country.`;}
  if(cause==='unknown'&&event!=='denied')msg+=' Cause unknown: this estimate assumes the airline cannot prove extraordinary circumstances. If it proves severe weather/air-traffic causes, fixed compensation can fall to '+cur+'0 — ask for flight-specific evidence.';
  setResult('f',fmt(per*pax,cur),`${fmt(per,cur)} per passenger × ${pax} passenger${pax>1?'s':''}. ${msg}`);
}
/* Train checker */
function trainCalc(){
  if(!$('tPrice'))return;
  const price=Math.max(0,parseFloat($('tPrice').value||0)),mins=Math.max(0,parseFloat($('tDelay').value||0)),type=$('tType').value,scheme=$('tScheme')?+$('tScheme').value:15;
  let pct=0;
  if(type==='season'){setResult('t','Check operator','Season ticket compensation is worked out from the ticket’s daily value and your train company’s Passenger’s Charter. Use the operator’s Delay Repay form within 28 days.');return;}
  if(mins>=120)pct=type==='single'?100:100;
  else if(mins>=60)pct=type==='single'?100:50;
  else if(mins>=30)pct=type==='single'?50:25;
  else if(mins>=15&&scheme===15)pct=type==='single'?25:12.5;
  if(!pct){setResult('t','£0','Your selected scheme starts at '+scheme+' minutes late. If you did not travel because the train was cancelled, ask for a ticket refund instead.');return;}
  setResult('t',fmt(price*pct/100),`Typical Delay Repay: ${pct}% of your ${type} ticket for ${mins} minutes’ delay arriving at your destination. Schemes vary by train company — confirm on the operator’s form and claim within 28 days.`);
}
/* Broadband checker */
function bbCalc(){
  if(!$('bType'))return;
  const type=$('bType').value,days=Math.max(0,parseFloat($('bDays').value||0)),missed=Math.max(0,parseInt($('bMissed').value||0));
  let total=missed*32.31,parts=[];
  if(missed)parts.push(`${missed} missed appointment${missed>1?'s':''} × £32.31`);
  if(type==='repair'){total+=days*10.34;parts.push(`${days} payable day${days===1?'':'s'} delayed repair × £10.34`);}
  if(type==='start'){total+=days*6.46;parts.push(`${days} day${days===1?'':'s'} late start × £6.46`);}
  setResult('b',fmt(Math.round(total*100)/100),`${parts.join(' + ')||'Add days or a missed appointment'}. Ofcom automatic compensation rates from 1 April 2026. It should be paid automatically as bill credit within 30 days — for loss of service, report the fault first; payment starts after two full working days.`);
}
/* US checker */
function usCalc(){
  if(!$('uScenario'))return;
  const s=$('uScenario').value,ticket=Math.max(0,parseFloat($('uTicket').value||0)),fees=Math.max(0,parseFloat($('uFees').value||0));
  const map={
    cancel:['Full refund due','Airline cancelled and you did not accept rebooking or a voucher: refund of ticket + fees to original payment, automatically. Credit card: within 7 business days; other payment: 20 calendar days.'],
    change:['Full refund due','Significant change (domestic 3+ hours, international 6+ hours, different airport, more connections or downgrade) and you do not accept it: full refund to original payment.'],
    bag:['Bag fee refund due','Checked bag not delivered within 12 hours (domestic) or 15/30 hours (international, by flight length) after you filed a mishandled-bag report: checked-bag fee refund. You may also claim reasonable expenses for essentials.'],
    extra:['Fee refund due','Paid extra not provided (Wi-Fi, seat selection, entertainment): refund of that fee.'],
    delay:['No fixed cash compensation','The US has no EU261-style fixed delay compensation. If you still travel, compensation depends on the airline’s customer service plan (meals/hotel for controllable delays). If the change is significant and you do not travel, choose the refund instead.'],
    denied:['Denied boarding compensation','Involuntary denied boarding on US domestic flights can pay 200% of one-way fare (up to $1,075) for 1–2 hour arrival delay, or 400% (up to $2,150) over 2 hours. Amounts are inflation-adjusted — confirm current DOT figures.']
  };
  const [title,note]=map[s];
  let amt=(s==='cancel'||s==='change')?fmt(ticket+fees,'$'):title;
  if(s==='denied'){const d=$('uDelay')?+$('uDelay').value:1;
    amt=d===0?'$0 fixed':fmt(Math.min(ticket*(d===1?2:4),d===1?1075:2150),'$');
    setResult('u',amt,(d===0?'Replacement arriving under 1 hour late: no fixed denied-boarding compensation on US domestic rules. ':('Estimated as '+(d===1?'200% of one-way fare, capped at $1,075':'400% of one-way fare, capped at $2,150')+' — enter your one-way fare as ticket price above. '))+note);
    return;}
  setResult('u',amt,note+' Keep the cancellation/change notice and do not accept a voucher if you want cash back.');
}
/* Australia checker */
function auCalc(){
  if(!$('aScenario'))return;
  const s=$('aScenario').value,exp=Math.max(0,parseFloat($('aExpenses').value||0));
  const map={
    airline:['Refund or replacement likely','Australia has no fixed EU261-style payment. Under Australian Consumer Law guarantees, if the airline cancels or significantly delays and cannot supply the service within a reasonable time, you may choose a refund or replacement flight — a “non-refundable fare” label does not remove those rights.'],
    weather:['Depends on circumstances','Consumer guarantees may still apply for severe weather, but remedies depend on the disruption and how long the delay is. Ask for rebooking, care under the airline policy, or a refund if you no longer travel.'],
    thirdparty:['Check booking terms','If a third party caused the disruption (for example government airspace closure), consumer guarantees are unlikely to apply and your remedy usually depends on the booking terms and travel insurance.'],
    change:['Check booking terms','If you chose to cancel or change, consumer guarantees do not apply. Your remedy depends on fare rules; ask about taxes/fees refund and credit expiry.']
  };
  const [title,note]=map[s];
  setResult('a',(exp&&(s==='airline'||s==='weather'))?fmt(exp,'A$')+' expenses to claim':title,note+' Keep receipts for reasonable extra costs (meals, hotel, transport) and complain to the airline first, then the Airline Customer Advocate / ACCC guidance if unresolved.');
}
const AIRPORTS=[["LHR","London Heathrow",51.47,-0.45],["LGW","London Gatwick",51.15,-0.18],["STN","London Stansted",51.89,0.24],["LTN","London Luton",51.87,-0.37],["LCY","London City",51.51,0.06],["MAN","Manchester",53.35,-2.28],["BHX","Birmingham",52.45,-1.75],["EDI","Edinburgh",55.95,-3.36],["GLA","Glasgow",55.87,-4.43],["BRS","Bristol",51.38,-2.72],["NCL","Newcastle",55.04,-1.69],["LPL","Liverpool",53.33,-2.85],["EMA","East Midlands",52.83,-1.33],["LBA","Leeds Bradford",53.87,-1.66],["BFS","Belfast International",54.66,-5.22],["CWL","Cardiff",51.40,-3.34],["SOU","Southampton",50.95,-1.36],["ABZ","Aberdeen",57.20,-2.20],["BOH","Bournemouth",50.78,-1.84],["EXT","Exeter",50.73,-3.41],["DUB","Dublin",53.42,-6.27],["ORK","Cork",51.84,-8.49],["SNN","Shannon",52.70,-8.92],["AMS","Amsterdam",52.31,4.76],["CDG","Paris Charles de Gaulle",49.01,2.55],["ORY","Paris Orly",48.72,2.36],["FRA","Frankfurt",50.04,8.56],["MUC","Munich",48.35,11.79],["BER","Berlin",52.36,13.50],["HAM","Hamburg",53.63,9.99],["DUS","Dusseldorf",51.28,6.77],["CGN","Cologne",50.87,7.14],["STR","Stuttgart",48.69,9.22],["ZRH","Zurich",47.46,8.55],["GVA","Geneva",46.24,6.11],["VIE","Vienna",48.11,16.57],["PRG","Prague",50.10,14.26],["WAW","Warsaw",52.17,20.97],["KRK","Krakow",50.08,19.78],["BUD","Budapest",47.44,19.26],["MAD","Madrid",40.47,-3.57],["BCN","Barcelona",41.30,2.08],["PMI","Palma Mallorca",39.55,2.73],["ALC","Alicante",38.28,-0.56],["AGP","Malaga",36.67,-4.50],["TFS","Tenerife South",28.04,-16.57],["LPA","Gran Canaria",27.93,-15.39],["ACE","Lanzarote",28.95,-13.61],["FUE","Fuerteventura",28.45,-13.86],["IBZ","Ibiza",38.87,1.37],["VLC","Valencia",39.49,-0.48],["SVQ","Seville",37.42,-5.89],["BIO","Bilbao",43.30,-2.91],["FAO","Faro",37.01,-7.97],["LIS","Lisbon",38.77,-9.13],["OPO","Porto",41.25,-8.68],["FNC","Madeira Funchal",32.70,-16.77],["FCO","Rome Fiumicino",41.80,12.25],["MXP","Milan Malpensa",45.63,8.73],["VCE","Venice",45.51,12.35],["NAP","Naples",40.88,14.29],["ATH","Athens",37.94,23.94],["SKG","Thessaloniki",40.52,22.97],["HER","Heraklion Crete",35.34,25.18],["RHO","Rhodes",36.41,28.09],["CFU","Corfu",39.60,19.91],["ZTH","Zakynthos",37.75,20.88],["MLA","Malta",35.86,14.48],["LCA","Larnaca Cyprus",34.88,33.62],["PFO","Paphos Cyprus",34.72,32.49],["AYT","Antalya",36.90,30.79],["DLM","Dalaman",36.71,28.79],["BJV","Bodrum",37.25,27.66],["IST","Istanbul",41.28,28.75],["SAW","Istanbul Sabiha",40.91,29.31],["CPH","Copenhagen",55.62,12.66],["ARN","Stockholm",59.65,17.92],["OSL","Oslo",60.19,11.10],["HEL","Helsinki",60.32,24.96],["KEF","Reykjavik Keflavik",63.99,-22.61],["BRU","Brussels",50.90,4.48],["LUX","Luxembourg",49.62,6.22],["NCE","Nice",43.67,7.22],["LYS","Lyon",45.73,5.08],["TLS","Toulouse",43.63,1.36],["MRS","Marseille",43.44,5.22],["BOD","Bordeaux",44.83,-0.72],["NTE","Nantes",47.16,-1.61],["OTP","Bucharest",44.57,26.10],["SOF","Sofia",42.70,23.41],["ZAG","Zagreb",45.74,16.07],["DBV","Dubrovnik",42.56,18.27],["SPU","Split",43.54,16.30],["BEG","Belgrade",44.82,20.31],["TIA","Tirana",41.41,19.72],["RIX","Riga",56.92,23.97],["TLL","Tallinn",59.41,24.83],["VNO","Vilnius",54.63,25.29],["DXB","Dubai",25.25,55.36],["DOH","Doha",25.27,51.61],["AUH","Abu Dhabi",24.43,54.65],["CAI","Cairo",30.12,31.41],["HRG","Hurghada",27.18,33.80],["SSH","Sharm El Sheikh",27.98,34.39],["RAK","Marrakech",31.61,-8.04],["AGA","Agadir",30.33,-9.41],["CMN","Casablanca",33.37,-7.59],["TUN","Tunis",36.85,10.23],["JFK","New York JFK",40.64,-73.78],["EWR","Newark",40.69,-74.17],["BOS","Boston",42.36,-71.01],["IAD","Washington Dulles",38.95,-77.46],["ATL","Atlanta",33.64,-84.43],["ORD","Chicago O'Hare",41.97,-87.91],["DFW","Dallas Fort Worth",32.90,-97.04],["DEN","Denver",39.86,-104.67],["LAX","Los Angeles",33.94,-118.41],["SFO","San Francisco",37.62,-122.38],["SEA","Seattle",47.45,-122.31],["MIA","Miami",25.79,-80.29],["MCO","Orlando",28.55,-81.31],["LAS","Las Vegas",36.08,-115.15],["PHX","Phoenix",33.44,-112.07],["IAH","Houston",29.99,-95.34],["CLT","Charlotte",35.21,-80.94],["DTW","Detroit",42.22,-83.35],["MSP","Minneapolis",44.88,-93.22],["SAN","San Diego",32.73,-117.19],["TPA","Tampa",27.98,-82.53],["PDX","Portland",45.59,-122.60],["AUS","Austin",30.19,-97.67],["BNA","Nashville",36.12,-86.68],["SLC","Salt Lake City",40.79,-111.98],["HNL","Honolulu",21.32,-157.92],["YYZ","Toronto",43.68,-79.63],["YVR","Vancouver",49.19,-123.18],["YUL","Montreal",45.47,-73.74],["MEX","Mexico City",19.44,-99.07],["CUN","Cancun",21.04,-86.87],["SYD","Sydney",-33.95,151.18],["MEL","Melbourne",-37.67,144.84],["BNE","Brisbane",-27.38,153.12],["PER","Perth",-31.94,115.97],["ADL","Adelaide",-34.94,138.53],["OOL","Gold Coast",-28.16,153.50],["CNS","Cairns",-16.89,145.75],["CBR","Canberra",-35.31,149.19],["HBA","Hobart",-42.84,147.51],["DRW","Darwin",-12.41,130.88],["AKL","Auckland",-37.01,174.79],["WLG","Wellington",-41.33,174.81],["CHC","Christchurch",-43.49,172.53],["SIN","Singapore",1.36,103.99],["HKG","Hong Kong",22.31,113.91],["NRT","Tokyo Narita",35.77,140.39],["HND","Tokyo Haneda",35.55,139.78],["ICN","Seoul Incheon",37.46,126.44],["BKK","Bangkok",13.69,100.75],["KUL","Kuala Lumpur",2.75,101.71],["DEL","Delhi",28.57,77.10],["BOM","Mumbai",19.09,72.87],["BLR","Bengaluru",13.20,77.71],["HYD","Hyderabad",17.23,78.43],["MAA","Chennai",13.06,80.17],["CCU","Kolkata",22.65,88.45],["DAC","Dhaka",23.84,90.40],["CMB","Colombo",7.17,79.88],["KHI","Karachi",24.91,67.16],["LHE","Lahore",31.52,74.40],["ISB","Islamabad",33.55,73.10],["PEK","Beijing",40.08,116.58],["PVG","Shanghai",31.14,121.81],["CAN","Guangzhou",23.39,113.30],["TPE","Taipei",25.08,121.23],["MNL","Manila",14.51,121.02],["CGK","Jakarta",-6.13,106.66],["DPS","Bali Denpasar",-8.75,115.17],["SGN","Ho Chi Minh City",10.82,106.65],["HAN","Hanoi",21.21,105.80]];
function findAirport(v){if(!v)return null;v=v.trim().toUpperCase();if(!v)return null;
  let a=AIRPORTS.find(x=>x[0]===v);if(a)return a;
  a=AIRPORTS.find(x=>(x[0]+' — '+x[1]).toUpperCase()===v);if(a)return a;
  const m=AIRPORTS.filter(x=>x[1].toUpperCase().startsWith(v)||x[0].startsWith(v));
  return m.length===1?m[0]:null;}
function havKm(a,b){const R=6371,r=d=>d*Math.PI/180,dLa=r(b[2]-a[2]),dLo=r(b[3]-a[3]);
  const h=Math.sin(dLa/2)**2+Math.cos(r(a[2]))*Math.cos(r(b[2]))*Math.sin(dLo/2)**2;
  return Math.round(2*R*Math.asin(Math.sqrt(h)));}
function distCalc(){
  if(!$('fFrom'))return;
  const a=findAirport($('fFrom').value),b=findAirport($('fTo').value),out=$('fDist');
  if(a&&b){const km=havKm(a,b),band=km<=1500?0:(km<=3500?1:2);
    $('fBand').value=String(band);
    out.innerHTML=`<strong>${a[0]} → ${b[0]}: approx ${km.toLocaleString()} km</strong> — distance band set automatically (${['up to 1,500 km','1,500–3,500 km','over 3,500 km'][band]}). Great-circle estimate; airline/regulator distance is final.`;
  }else if(out){out.textContent='Pick both airports to auto-set the distance band, or choose the band manually below.';}
  flightCalc();
}
/* Claim letter */
function letterGen(){
  if(!$('lName'))return;
  const name=$('lName').value||'[Your name]',airline=$('lAirline').value||'[Airline]',flight=$('lFlight').value||'[Flight number and date]',route=$('lRoute').value||'[Route]',amt=$('lAmount').value||'[amount]',ref=($('lRef')&&$('lRef').value)||'[booking reference]',ev=$('lEvent')?$('lEvent').value:'delay',rule=$('lRule')?$('lRule').value:'UK261';
  const what={delay:'My arrival at the final destination was delayed by 3 hours or more',cancel:'My flight was cancelled at short notice',denied:'I was denied boarding against my will'}[ev];
  $('lOut').value=`Dear ${airline} Customer Relations,\n\nI am claiming flight compensation for flight ${flight} (${route}).\n\n${what}. Under ${rule}, I believe compensation of ${amt} is due.\n\nPlease pay this amount, or provide specific evidence of any extraordinary circumstances affecting this flight. Please also confirm how you will reimburse reasonable care expenses evidenced by my receipts.\n\nBooking reference: ${ref}\nPassenger name(s): ${name}\n\nThank you,\n${name}`;
}
document.addEventListener('DOMContentLoaded',()=>{
  ['fRule','fEvent','fBand','fCause','fDelay','fPax','fNotice','fReroute','fDate'].forEach(id=>{const e=$(id);if(e){e.addEventListener('input',flightCalc);e.addEventListener('change',flightCalc);}});
  ['tPrice','tDelay','tType','tScheme'].forEach(id=>{const e=$(id);if(e)e.addEventListener('input',trainCalc);});
  ['bType','bDays','bMissed'].forEach(id=>{const e=$(id);if(e){e.addEventListener('input',bbCalc);e.addEventListener('change',bbCalc);}});
  ['uScenario','uTicket','uFees','uDelay'].forEach(id=>{const e=$(id);if(e){e.addEventListener('input',usCalc);e.addEventListener('change',usCalc);}});
  ['aScenario','aExpenses'].forEach(id=>{const e=$(id);if(e){e.addEventListener('input',auCalc);e.addEventListener('change',auCalc);}});
  ['lName','lAirline','lFlight','lRoute','lAmount','lRef','lEvent','lRule'].forEach(id=>{const e=$(id);if(e)e.addEventListener('input',letterGen);});
  const dl=$('airportList');if(dl){dl.innerHTML=AIRPORTS.map(a=>`<option value="${a[0]} — ${a[1]}"></option>`).join('');}
  ['fFrom','fTo'].forEach(id=>{const e=$(id);if(e){e.addEventListener('input',distCalc);e.addEventListener('change',distCalc);}});
  flightCalc();trainCalc();bbCalc();usCalc();auCalc();letterGen();
});
