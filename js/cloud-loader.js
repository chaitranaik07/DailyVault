// Cloud services are optional for startup. Load SDKs sequentially, without blocking page rendering.
(function(){
 const urls=['firebase-app-compat.js','firebase-auth-compat.js','firebase-firestore-compat.js'];
        const config = {
            apiKey: "AIzaSyASJcJ9AQq-HEz518ZU0GJLsTCVFyrGiE0",
            authDomain: "dailyvault-07.firebaseapp.com",
            projectId: "dailyvault-07",
            storageBucket: "dailyvault-07.firebasestorage.app",
            messagingSenderId: "993954020964",
            appId: "1:993954020964:web:d53416623334b1583ca971"
        };

 let pending;
 function loadScript(url){return new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='js/vendor/'+url;
  script.async=true;let done=false;
  const finish=(ok)=>{if(done)return;done=true;clearTimeout(timer);script.onload=script.onerror=null;if(ok)resolve();else{script.remove();reject(new Error('Cloud service unavailable'));}};
  const timer=setTimeout(()=>finish(false),5000);script.onload=()=>finish(true);script.onerror=()=>finish(false);document.head.append(script);
 });}
 window.DVCloud={ready(){return pending||=(async()=>{
  try{await loadScript(urls[0]);await Promise.all(urls.slice(1).map(loadScript));
   if(!window.firebase.apps.length)window.firebase.initializeApp(config);
   return !!(window.firebase.auth&&window.firebase.firestore);
  }catch(error){console.warn('DailyVault cloud unavailable:',error.message);return false;}
 })();}};
})();
