/* ══ FIREBASE / FIRESTORE — sync online/offline ══ */
const FS_KEYS=['ctm_eqs','ctm_lans','ctm_func','ctm_diarias','ctm_restaurante','ctm_reflans','ctm_rdoatv','ctm_rdolans','ctm_obras','ctm_origens','ctm_transplane','ctm_transpsimples','ctm_manuts','ctm_movobra','ctm_abasts','ctm_matmov'];
let fsDb=null, fsReady=false;
try{
  firebase.initializeApp({
  apiKey: "AIzaSyCqvAExQYfvpI9sYc7lUDY8XskT9U9Fvag",
  authDomain: "ctm-gestao.firebaseapp.com",
  projectId: "ctm-gestao",
  storageBucket: "ctm-gestao.firebasestorage.app",
  messagingSenderId: "1023081976778",
  appId: "1:1023081976778:web:c3db8b5f9ae968e8f63533"
});
  firebase.firestore().enablePersistence({synchronizeTabs:true}).catch(function(e){console.warn('Firestore persistence:',e.code);});
  fsDb=firebase.firestore();
}catch(e){console.warn('Firebase init falhou',e);}

function fsCollection(){return fsDb.collection('ctm_data');}
function fsPush(key,value){
  if(!fsReady||!fsDb)return;
  const now=Date.now();
  try{localStorage.setItem(key+'_ts',String(now));}catch(e){}
  fsCollection().doc(key).set({value:value,updatedAt:now}).catch(function(e){console.warn('Firestore push falhou ('+key+'):',e.code||e);});
}
function fsPushTudo(){
  FS_KEYS.forEach(function(key){
    const raw=localStorage.getItem(key);
    if(raw!==null){try{fsPush(key,JSON.parse(raw));}catch(e){}}
  });
}
function fsPullAll(){
  if(!fsDb)return Promise.resolve();
  return fsCollection().get().then(function(snap){
    if(snap.empty){
      fsPushTudo();
      localStorage.setItem('ctm_fs_bootstrap_done','1');
    }else{
      let mudou=false;
      snap.forEach(function(doc){
        const data=doc.data();
        if(data&&('value' in data)){
          const cloudTs=data.updatedAt||0;
          const localTs=parseInt(localStorage.getItem(doc.id+'_ts')||'0',10);
          if(cloudTs>=localTs){
            localStorage.setItem(doc.id,JSON.stringify(data.value));
            localStorage.setItem(doc.id+'_ts',String(cloudTs));
            mudou=true;
          }
        }
      });
      if(!localStorage.getItem('ctm_fs_bootstrap_done')){
        localStorage.setItem('ctm_fs_bootstrap_done','1');
        if(mudou){
          toast('☁️ Dados baixados da nuvem! Atualizando...','ok');
          setTimeout(function(){location.reload();},1200);
          return;
        }
      }
    }
    if(typeof updateDBStatus==='function')updateDBStatus();
  }).catch(function(e){console.warn('Firestore pull falhou (offline?)',e.code||e);});
}
if(fsDb){
  firebase.auth().onAuthStateChanged(function(user){
    if(user){
      fsReady=true;
      fsPullAll();
    }
  });
  firebase.auth().signInAnonymously().catch(function(e){console.warn('Login anonimo falhou',e.code||e);});
}

/* ══ DB ═══════════════════════════════════════════════════ */
const DB={
  get eqs(){try{return JSON.parse(localStorage.getItem('ctm_eqs')||'[]')}catch{return[]}},
  set eqs(v){try{localStorage.setItem('ctm_eqs',JSON.stringify(v));fsPush('ctm_eqs',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  get lans(){try{return JSON.parse(localStorage.getItem('ctm_lans')||'[]')}catch{return[]}},
  set lans(v){try{localStorage.setItem('ctm_lans',JSON.stringify(v));fsPush('ctm_lans',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  get func(){try{return JSON.parse(localStorage.getItem('ctm_func')||'[]')}catch{return[]}},
  set func(v){try{localStorage.setItem('ctm_func',JSON.stringify(v));fsPush('ctm_func',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  get diarias(){try{return JSON.parse(localStorage.getItem('ctm_diarias')||'[]')}catch{return[]}},
  set diarias(v){try{localStorage.setItem('ctm_diarias',JSON.stringify(v));fsPush('ctm_diarias',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  // RESTAURANTE (objeto único)
  get restaurante(){try{return JSON.parse(localStorage.getItem('ctm_restaurante')||'null')}catch{return null}},
  set restaurante(v){try{localStorage.setItem('ctm_restaurante',JSON.stringify(v));fsPush('ctm_restaurante',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  // LANÇAMENTOS DE REFEIÇÃO
  get refLans(){try{return JSON.parse(localStorage.getItem('ctm_reflans')||'[]')}catch{return[]}},
  set refLans(v){try{localStorage.setItem('ctm_reflans',JSON.stringify(v));fsPush('ctm_reflans',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  // RDO – ATIVIDADES
  get rdoAtv(){try{return JSON.parse(localStorage.getItem('ctm_rdoatv')||'[]')}catch{return[]}},
  set rdoAtv(v){try{localStorage.setItem('ctm_rdoatv',JSON.stringify(v));fsPush('ctm_rdoatv',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  // RDO – LANÇAMENTOS DE VIAGENS
  get rdoLans(){try{return JSON.parse(localStorage.getItem('ctm_rdolans')||'[]')}catch{return[]}},
  set rdoLans(v){try{localStorage.setItem('ctm_rdolans',JSON.stringify(v));fsPush('ctm_rdolans',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  // CADASTRO CENTRAL DE OBRAS
  get obras(){try{return JSON.parse(localStorage.getItem('ctm_obras')||'[]')}catch{return[]}},
  set obras(v){try{localStorage.setItem('ctm_obras',JSON.stringify(v));fsPush('ctm_obras',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  // ORIGENS DE TRANSPORTE
  get origens(){try{return JSON.parse(localStorage.getItem('ctm_origens')||'[]')}catch{return[]}},
  set origens(v){try{localStorage.setItem('ctm_origens',JSON.stringify(v));fsPush('ctm_origens',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  // LANÇAMENTOS DE TRANSPORTE
  get transpLans(){try{return JSON.parse(localStorage.getItem('ctm_transplane')||'[]')}catch{return[]}},
  set transpLans(v){try{localStorage.setItem('ctm_transplane',JSON.stringify(v));fsPush('ctm_transplane',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  // LANÇAMENTOS DE TRANSPORTE — MODO SIMPLES (data/caminhão/material/atividade/viagens)
  get transpSimples(){try{return JSON.parse(localStorage.getItem('ctm_transpsimples')||'[]')}catch{return[]}},
  set transpSimples(v){try{localStorage.setItem('ctm_transpsimples',JSON.stringify(v));fsPush('ctm_transpsimples',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  // MANUTENÇÕES DE EQUIPAMENTO (início/fim)
  get manuts(){try{return JSON.parse(localStorage.getItem('ctm_manuts')||'[]')}catch{return[]}},
  set manuts(v){try{localStorage.setItem('ctm_manuts',JSON.stringify(v));fsPush('ctm_manuts',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  // MOVIMENTAÇÃO DE OBRA (chegada/saída - horímetro/combustível)
  get movObra(){try{return JSON.parse(localStorage.getItem('ctm_movobra')||'[]')}catch{return[]}},
  set movObra(v){try{localStorage.setItem('ctm_movobra',JSON.stringify(v));fsPush('ctm_movobra',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},

  get abasts(){try{return JSON.parse(localStorage.getItem('ctm_abasts')||'[]')}catch{return[]}},
  set abasts(v){try{localStorage.setItem('ctm_abasts',JSON.stringify(v));fsPush('ctm_abasts',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
  get matMov(){try{return JSON.parse(localStorage.getItem('ctm_matmov')||'[]')}catch{return[]}},
  set matMov(v){try{localStorage.setItem('ctm_matmov',JSON.stringify(v));fsPush('ctm_matmov',v);updateDBStatus();}catch{toast('Erro ao salvar!','err')}},
};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
