// سجل قراءات العدّاد — الحسابات (تشتغل على Node)
function num(x){x=Number(x);return isFinite(x)?x:0;}
function byDate(a,b){return String(a.date).localeCompare(String(b.date));}
function sorted(rows){return (rows||[]).slice().sort(byDate);}
function deltas(rows){
  var s=sorted(rows),out=[];
  for(var i=1;i<s.length;i++){
    var prev=num(s[i-1].value),cur=num(s[i].value),d=cur-prev;
    out.push({id:s[i].id,date:s[i].date,from:prev,to:cur,units:d,valid:d>=0});
  }
  return out;
}
function cost(units,price,fixed){
  var u=num(units),p=num(price),f=num(fixed);
  return {units:u,total:Math.round((u*p+f)*100)/100};
}
function monthly(rows,price,fixed){
  var by={};
  deltas(rows).forEach(function(d){
    if(!d.valid)return;
    var m=String(d.date).slice(0,7);
    by[m]=(by[m]||0)+d.units;
  });
  return Object.keys(by).sort().map(function(m){return {month:m,units:Math.round(by[m]*100)/100,total:cost(by[m],price,fixed).total};});
}
function stats(rows,price,fixed){
  var ds=deltas(rows).filter(function(d){return d.valid;});
  if(!ds.length)return null;
  var last=ds[ds.length-1];
  var total=ds.reduce(function(a,d){return a+d.units;},0);
  return {
    lastUnits:last.units,
    lastCost:cost(last.units,price,fixed).total,
    avg:Math.round(total/ds.length*100)/100,
    total:Math.round(total*100)/100,
    totalCost:cost(total,price,fixed).total,
    months:monthly(rows,price,fixed).length
  };
}
function toCsv(rows,price,fixed){
  var out=['التاريخ,القراءة,الاستهلاك,سعر الوحدة,التكلفة'];
  var map={};
  deltas(rows).forEach(function(d){map[d.id]=d;});
  sorted(rows).forEach(function(r){
    var d=map[r.id];
    out.push([r.date,r.value,d&&d.valid?d.units:'',num(price),d&&d.valid?cost(d.units,price,fixed).total:''].join(','));
  });
  return out.join('\n');
}
if(typeof module!=='undefined')module.exports={num:num,sorted:sorted,deltas:deltas,cost:cost,monthly:monthly,stats:stats,toCsv:toCsv};
