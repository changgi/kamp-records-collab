// KAMP v3 — localStorage 기반 storage shim (kamp3: prefix)
(function(){
  var P = "kamp3:";
  if (typeof window === "undefined" || window.storage) return;
  window.storage = {
    get: async function(k){ try{ var v = localStorage.getItem(P+k); return v ? {key:k, value:v, shared:false} : null; }catch(e){ return null; } },
    set: async function(k, v){ try{ localStorage.setItem(P+k, typeof v==="string" ? v : JSON.stringify(v)); return {key:k, value:v, shared:false}; }catch(e){ return null; } },
    delete: async function(k){ try{ localStorage.removeItem(P+k); return {key:k, deleted:true, shared:false}; }catch(e){ return null; } },
    list: async function(p){ try{ var keys=[]; for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k.startsWith(P+(p||""))) keys.push(k.substring(P.length)); } return {keys:keys, shared:false}; }catch(e){ return {keys:[], shared:false}; } }
  };
})();
