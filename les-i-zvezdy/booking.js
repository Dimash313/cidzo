/* Calendar arithmetic uses integer days, in the time zone of the property.
   A stay includes the arrival night and excludes the departure day. */
const Camp = (() => {
  const ms=86400000, day=n=>new Date(n*ms);
  function today() {
    const dt=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Almaty'}).format(new Date());
    return Date.parse(dt)/ms
  }
  const houses=[
    {cap:4,area:42,beds:2,pet:true,rate:48000},
    {cap:2,area:28,beds:1,pet:false,rate:42000},
    {cap:6,area:68,beds:3,pet:true,rate:65000},
    {cap:3,area:26,beds:2,pet:false,rate:30000}
  ];
  const range=(a,b)=>Array.from({length:Math.max(0,b-a)},(_,ix)=>ix+a);
  const overlaps=(a,b,c,d)=>a<d&&c<b;
  function seed(start=today()){
    const slots=[];
    for(let k=0;k<14;k++){
      const first=start+28*k
      const busy=[[[0,1],[7,10],[16,18],[24,26]],[[1,3],[7,12],[14,17],[23,24]],[[2,4],[7,9],[14,16],[20,24]],[[0,2],[6,9],[13,17],[25,28]]]
      busy.forEach((set,id)=>set.forEach(([x,y])=>slots.push({id,a:first+x,b:first+y,kind:'booking'})))
    }
    return {slots,prices:houses.map(h=>h.rate),enabled:houses.map(()=>true),requests:[],weekend:15,holiday:30}
  }
  const holidays=['01-01','01-02','01-07','03-08','03-21','03-22','03-23','05-01','05-07','05-09','07-06','08-30','10-25','12-16','12-31'];
  function tariff(n){
    const date=day(n)
    return holidays.includes(date.toISOString().slice(5,10))?'holiday':[5,6].includes(date.getUTCDay())?'weekend':'weekday'
  }
  function free(db,id,a,b) {
    return Number.isInteger(a)&&Number.isInteger(b)&&b>a&&db.enabled[id]&&!db.slots.some(s=>s.id===id&&overlaps(a,b,s.a,s.b))
  }
  const fits=(id,q)=>houses[id].cap>=q.adults+q.kids&&(!q.pet||houses[id].pet)
  const eligible=(db,q)=>[0,1,2,3].filter(id=>db.enabled[id]&&(q.id===-1||id===q.id)&&fits(id,q))
  const available=(db,q,a=q.a,b=q.b)=>eligible(db,q).filter(i=>free(db,i,a,b))
  function nearest(db,q,from=q.a+1,limit=today()+366){
    for(let a=from;a+q.b-q.a<=limit;a++){
      const b=a+q.b-q.a
      if(available(db,q,a,b).length)return {a,b}
    }
    return null
  }
  function night(db,id,n){
    return Math.round(db.prices[id]*(100+(db[tariff(n)]||0))/100)
  }
  function quote(db,id,q,extras=[]){
    const nights=range(q.a,q.b),guests=q.adults+q.kids
    const base=nights.reduce((s,n)=>s+night(db,id,n),0)
    const options=[3500*guests*nights.length,18000,4000*guests,7500]
    const pet=q.pet?5000:0
    return {base,options,pet,total:base+pet+options.reduce((s,n,j)=>s+(extras.includes(j)?n:0),0)}
  }
  function reserve(db,slot,now=today()){
    const {id,a,b}=slot
    if(a<now||b>now+366||!free(db,id,a,b))return false
    db.slots.push(slot);return true
  }
  return {today,day,range,houses,seed,tariff,free,fits,eligible,available,nearest,night,quote,reserve}
})();
if(typeof module!=='undefined')module.exports=Camp;
