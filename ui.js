(function(){
  var K='vz_meter_v1',S='vz_meter_set_v1',rows=[],set={};
  function $(i){return document.getElementById(i);}
  try{rows=JSON.parse(localStorage.getItem(K)||'[]');}catch(e){rows=[];}
  try{set=JSON.parse(localStorage.getItem(S)||'{}');}catch(e){set={};}
  function save(){localStorage.setItem(K,JSON.stringify(rows));localStorage.setItem(S,JSON.stringify(set));}
  function fmt(n){return (Math.round(n*100)/100).toLocaleString('ar-EG');}
  function render(){
    var p=num($('price').value||set.price||0),f=num($('fixed').value||set.fixed||0);
    var st=stats(rows,p,f),ds=deltas(rows),map={};
    ds.forEach(function(d){map[d.id]=d;});
    var tb=$('rows');tb.innerHTML='';
    sorted(rows).slice().reverse().forEach(function(r){
      var d=map[r.id],tr=document.createElement('tr');
      tr.innerHTML='<td></td><td></td><td></td><td></td><td><button class="mini">حذف</button></td>';
      tr.children[0].textContent=r.date;
      tr.children[1].textContent=fmt(num(r.value));
      if(d&&d.valid){tr.children[2].textContent=fmt(d.units);tr.children[3].textContent=fmt(cost(d.units,p,f).total)+' ج.م';}
      else{tr.children[2].textContent='—';tr.children[3].textContent='—';}
      tr.querySelector('button').onclick=function(){rows=rows.filter(function(x){return x.id!==r.id;});save();render();};
      tb.appendChild(tr);
    });
    $('empty').hidden=rows.length>0;
    if(st){
      $('s1').textContent=fmt(st.lastUnits);$('s2').textContent=fmt(st.lastCost)+' ج.م';
      $('s3').textContent=fmt(st.avg);$('s4').textContent=fmt(st.total)+' وحدة';
    }else{['s1','s2','s3','s4'].forEach(function(i){$(i).textContent='—';});}
  }
  $('add').onclick=function(){
    var v=$('value').value.trim(),d=$('date').value;
    var msg=$('msg');
    if(v===''||!d){msg.hidden=false;msg.textContent='اكتب القراءة والتاريخ الأول.';return;}
    var dup=rows.filter(function(r){return r.date===d;})[0];
    if(dup){msg.hidden=false;msg.textContent='فيه قراءة مسجّلة في نفس اليوم — امسحها الأول لو عايز تعدّلها.';return;}
    msg.hidden=true;
    rows.push({id:'r'+Date.now(),kind:$('kind').value,date:d,value:num(v)});
    set.price=num($('price').value);set.fixed=num($('fixed').value);
    save();render();
    $('value').value='';
  };
  $('csv').onclick=function(){
    var blob=new Blob(['\ufeff'+toCsv(rows,num($('price').value||set.price||0),num($('fixed').value||set.fixed||0))],{type:'text/csv;charset=utf-8'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='meter-readings.csv';a.click();
  };
  $('clear').onclick=function(){if(confirm('تمسح كل القراءات؟')){rows=[];save();render();}};
  ['price','fixed'].forEach(function(i){$(i).addEventListener('input',render);});
  (function init(){
    var d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());
    $('date').value=d.toISOString().slice(0,10);
    if(set.price)$('price').value=set.price;
    if(set.fixed)$('fixed').value=set.fixed;
  })();
  render();
})();
