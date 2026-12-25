(function(){
  'use strict';
  var d=document,root=d.documentElement;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');
  var top=d.getElementById('top'),prog=d.querySelector('.prog');

  function onScroll(){
    var y=window.pageYOffset||root.scrollTop;
    if(top){top.classList.toggle('solid',y>40);}
    if(prog){var h=root.scrollHeight-window.innerHeight;prog.style.transform='scaleX('+(h>0?Math.min(1,y/h):0)+')';}
    if(!reduce){
      var z=d.querySelectorAll('.zoom');
      for(var i=0;i<z.length;i++){
        var r=z[i].getBoundingClientRect();
        if(r.bottom>0&&r.top<window.innerHeight){
          var p=(r.top+r.height/2-window.innerHeight/2)/window.innerHeight;
          z[i].style.setProperty('--py',(p*-22).toFixed(1)+'px');
        }
      }
    }
  }
  var tick=false;
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(function(){onScroll();tick=false;});}},{passive:true});
  onScroll();

  /* Révélation à l'entrée dans l'écran */
  var sel='.head,.card,.item,.plan,.topo,.row,.who,.strip,.cnt,.gal figure,.rpic,.flow,.xpn,.xpt,.reel,.src li';
  var els=d.querySelectorAll(sel);
  if(reduce||!('IntersectionObserver' in window)){
    for(var a=0;a<els.length;a++)els[a].classList.add('in');
  }else{
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
    },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    for(var b=0;b<els.length;b++){
      els[b].classList.add('rv');
      var fx=els[b].matches('.rpic,.reel,.flow')?'fx-zoom':els[b].matches('.head,.xpn')?'fx-left':els[b].matches('.xpt')?'fx-right':'';
      if(fx)els[b].classList.add(fx);
      var sib=els[b].parentNode?Array.prototype.indexOf.call(els[b].parentNode.children,els[b]):0;
      els[b].style.setProperty('--dl',Math.min(sib,6)*70+'ms');
      io.observe(els[b]);
    }
  }

  /* Compteurs */
  var cs=d.querySelectorAll('[data-count]');
  function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,d.documentElement.lang==='en'?',':'\u202f');}
  function run(el){
    var raw=el.getAttribute('data-count');
    if(!/^\d+$/.test(raw)){return;}
    var end=parseInt(raw,10),t0=null,dur=1400;
    function step(t){
      if(t0===null)t0=t;
      var k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);
      el.textContent=fmt(Math.round(end*e));
      if(k<1)requestAnimationFrame(step);else el.textContent=fmt(end);
    }
    requestAnimationFrame(step);
  }
  if(!reduce&&'IntersectionObserver' in window){
    var co=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){run(e.target);co.unobserve(e.target);}});
    },{threshold:.6});
    for(var c=0;c<cs.length;c++)co.observe(cs[c]);
  }
})();

(function(){
  var f=document.getElementById('simf'); if(!f) return;
  var $=function(i){return document.getElementById(i)};
  var en=document.documentElement.lang==='en', kw=en?' kWp':' kWc';
  function n(v,d){return v.toLocaleString(en?'en-US':'fr-FR',{maximumFractionDigits:d})}
  function calc(){
    var kwh=+$('s-kwh').value, hsp=+$('s-hsp').value, part=+$('s-bat').value;
    var ok=kwh>0&&hsp>0, day=kwh/30, kwp=ok?day/(hsp*0.8):0, mod=Math.ceil(kwp*1000/580-1e-9), bat=day*part/(0.9*0.95);
    $('r-kwp').textContent=ok?n(kwp,1)+kw:'—';
    $('r-mod').textContent=ok?n(mod,0):'—';
    $('r-bat').textContent=ok&&part?n(bat,1)+' kWh':'—';
    var msg=en
      ?'Hello, my consumption is '+kwh+' kWh per month. Website estimate: '+n(kwp,1)+' kWp'+(part?', battery '+n(bat,1)+' kWh':'')+'.'
      :'Bonjour, ma consommation est de '+kwh+' kWh par mois. Estimation du site : '+n(kwp,1)+' kWc'+(part?', batterie '+n(bat,1)+' kWh':'')+'.';
    $('r-wa').href=($('s-pays').selectedIndex?'https://wa.me/21623588008':'https://wa.me/5571988500646')+'?text='+encodeURIComponent(msg);
  }
  $('s-pays').addEventListener('change',function(){$('s-hsp').value=this.value;calc()});
  f.addEventListener('input',calc); f.addEventListener('submit',function(e){e.preventDefault()}); calc();
})();
