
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
  if(cause==='unknown'&&event!=='denied')msg+=' Cause unknown: this estimate assumes the airline cannot prove extraordinary circumstances. If it proves severe weather/air-traffic causes, fixed compensation can fall to '+cur+'0 — ask for flight-specific evidence.';
  setResult('f',fmt(per*pax,cur),`${fmt(per,cur)} per passenger × ${pax} passenger${pax>1?'s':''}. ${msg}`);
}
/* Train checker */
function trainCalc(){
  if(!$('tPrice'))return;
  const price=Math.max(0,parseFloat($('tPrice').value||0)),mins=Math.max(0,parseFloat($('tDelay').value||0)),type=$('tType').value;
  let pct=0;
  if(type==='season'){setResult('t','Check operator','Season ticket compensation is worked out from the ticket’s daily value and your train company’s Passenger’s Charter. Use the operator’s Delay Repay form within 28 days.');return;}
  if(mins>=120)pct=type==='single'?100:100;
  else if(mins>=60)pct=type==='single'?100:50;
  else if(mins>=30)pct=type==='single'?50:25;
  else if(mins>=15)pct=type==='single'?25:12.5;
  if(!pct){setResult('t','£0','Most Delay Repay schemes start at 15 minutes late (some at 30). If you did not travel because the train was cancelled, ask for a ticket refund instead.');return;}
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
  const amt=(s==='cancel'||s==='change')?fmt(ticket+fees,'$'):title;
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
/* Claim letter */
function letterGen(){
  if(!$('lName'))return;
  const name=$('lName').value||'[Your name]',airline=$('lAirline').value||'[Airline]',flight=$('lFlight').value||'[Flight number and date]',route=$('lRoute').value||'[Route]',amt=$('lAmount').value||'[amount]';
  $('lOut').value=`Dear ${airline} Customer Relations,\n\nI am claiming flight compensation for flight ${flight} (${route}).\n\nMy arrival at the final destination was delayed by 3 hours or more / my flight was cancelled at short notice / I was denied boarding [delete as applicable]. Under UK261 / EU261 [delete as applicable], I believe compensation of ${amt} is due.\n\nPlease pay this amount, or provide specific evidence of any extraordinary circumstances affecting this flight. Please also confirm how you will reimburse reasonable care expenses evidenced by my receipts.\n\nBooking reference: [add reference]\nPassenger name(s): ${name}\n\nThank you,\n${name}`;
}
document.addEventListener('DOMContentLoaded',()=>{
  ['fRule','fEvent','fBand','fCause','fDelay','fPax','fNotice','fReroute'].forEach(id=>{const e=$(id);if(e){e.addEventListener('input',flightCalc);e.addEventListener('change',flightCalc);}});
  ['tPrice','tDelay','tType'].forEach(id=>{const e=$(id);if(e)e.addEventListener('input',trainCalc);});
  ['bType','bDays','bMissed'].forEach(id=>{const e=$(id);if(e){e.addEventListener('input',bbCalc);e.addEventListener('change',bbCalc);}});
  ['uScenario','uTicket','uFees'].forEach(id=>{const e=$(id);if(e){e.addEventListener('input',usCalc);e.addEventListener('change',usCalc);}});
  ['aScenario','aExpenses'].forEach(id=>{const e=$(id);if(e){e.addEventListener('input',auCalc);e.addEventListener('change',auCalc);}});
  ['lName','lAirline','lFlight','lRoute','lAmount'].forEach(id=>{const e=$(id);if(e)e.addEventListener('input',letterGen);});
  flightCalc();trainCalc();bbCalc();usCalc();auCalc();letterGen();
});
