'use strict'
// Dates are integral calendar days in Kazakhstan. The departure date is exclusive.
const Stay = (() => {
  const today = () => {
    const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Almaty',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date())
    const part = type => +parts.find(p=>p.type===type).value
    return Date.UTC(part('year'),part('month')-1,part('day'))/86400000
  }
  const date = n=>new Date(86400000*n)
  const month = (day,offset=0)=> Date.UTC(date(day).getUTCFullYear(),date(day).getUTCMonth()+offset,1)/86400000
  const rooms=[
    {id:0,cap:6,area:65,price:65000,photos:['summer','room0','winter']},
    {id:1,cap:4,area:38,price:42000,photos:['room1','trip3']},
    {id:2,cap:2,area:24,price:20000,photos:['room2','room3']}
  ]
  const extras=[{price:3500,img:'trip2'},{price:12000,img:'trip0'},{price:9000,img:'trip3'}]
  const start=today(),limit=start+366
  function setup(raw){
    const prices=rooms.map(r=>r.price)
    const blocks=rooms.map(()=>({}))
    if(raw){
      for(const {id} of rooms){
        const p=raw?.prices?.[id]
        if(Number.isInteger(p)&&p>=1000&&p<=999999)prices[id]=p
        for(const [d,value] of Object.entries(raw?.blocks?.[id]||{})){
          if(Number.isInteger(+d)&&+d>=start&&+d<limit&&typeof value==='boolean')blocks[id][d]=value
        }
      }
    }
    return {prices,blocks}
  }
  function busy(config,id,d){
    return config.blocks[id][d]??[ [1,2,7,8,9,15,16,23], [3,4,10,11,12,18,19,24], [0,5,6,13,14,20,21,22] ][id].includes(d%27)
  }
  function free(config,id,a,b){
    if(!Number.isInteger(a)||!Number.isInteger(b)||a<start||b>limit||a>=b)return false
    for(let d=a;d<b;d++)if(busy(config,id,d))return false
    return true
  }
  const count=s=>s.adults+s.kids
  const fits=(config,id,s)=>rooms[id].cap>=count(s)&&(!s.budget||config.prices[id]<=s.budget)
  const options=(config,s,id=null)=>rooms.filter(r=>(id===null||r.id===id)&&fits(config,r.id,s))
  const matches=(config,s)=>options(config,s).filter(r=>!s.from||free(config,r.id,s.from,s.to))
  const nextFree=(config,id,d,n=1)=>{
    for(let i=Math.max(d,start);i+n<=limit;i++)if(free(config,id,i,i+n))return i
    return null
  }
  function quote(config,id,s){
    if(!fits(config,id,s)||!free(config,id,s.from,s.to))return null
    const nights=s.to-s.from, base=config.prices[id]*nights
    const costs=extras.map((e,i)=>s.extras[i]?e.price*(i===0?count(s)*nights:1):0)
    return {nights,base,costs,total:costs.reduce((sum,c)=>sum+c,base)}
  }
  return {start,limit,date,month,rooms,extras,setup,busy,free,count,fits,options,matches,nextFree,quote}
})()
if(typeof module!=='undefined')module.exports=Stay
