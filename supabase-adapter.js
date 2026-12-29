/* MHA Supabase compatibility layer. Stores the legacy app's document-shaped records
   in public.mha_documents so the existing MHA screens can be retained. */
(function(){
  const SUPABASE_URL='https://unmhvzdcycljpdlezlvw.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY='sb_publishable_jEodaHX6OSm1aE7KmmaFfg_Dn-hu-nJ';
  const sb=supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  const uid=u=>u?.id||u?.uid||null;
  const mapUser=u=>u?{uid:u.id,id:u.id,email:u.email,displayName:u.user_metadata?.display_name||u.email?.split('@')[0],phone:u.user_metadata?.phone||''}:null;
  const stamp=()=>new Date().toISOString();
  const clone=x=>JSON.parse(JSON.stringify(x,(k,v)=>v&&v.__mhaIncrement!==undefined?v.__mhaIncrement:v));
  function snapDoc(row){return {id:row.id,exists:!!row,data:()=>clone(row.data||{})};}
  class Query {
    constructor(col,id=null){this.col=col;this.id=id;this.filters=[];this.sort=null;this.max=null;}
    where(k,op,v){this.filters.push([k,op,v]);return this;}
    orderBy(k,dir='asc'){this.sort=[k,dir];return this;}
    limit(n){this.max=n;return this;}
    doc(id){return new Query(this.col,id||crypto.randomUUID());}
    async _rows(){
      let q=sb.from('mha_documents').select('id,data').eq('collection',this.col);
      if(this.id)q=q.eq('id',String(this.id));
      const {data,error}=await q; if(error)throw error;
      let rows=(data||[]).map(r=>({id:r.id,data:r.data||{}}));
      rows=rows.filter(r=>this.filters.every(([k,op,v])=>{const a=r.data?.[k];switch(op){case '==':case '===':return a===v;case '!=':return a!==v;case '>':return a>v;case '>=':return a>=v;case '<':return a<v;case '<=':return a<=v;case 'in':return Array.isArray(v)&&v.includes(a);default:return false;}}));
      if(this.sort){const [k,d]=this.sort;rows.sort((a,b)=>{const x=a.data?.[k],y=b.data?.[k];const xx=x??'',yy=y??'';return (xx>yy?1:xx<yy?-1:0)*(d==='desc'?-1:1)});}
      if(this.max!=null)rows=rows.slice(0,this.max);
      return rows;
    }
    async get(){const rows=await this._rows();if(this.id)return {exists:!!rows[0],id:this.id,data:()=>clone(rows[0]?.data||{})};return {docs:rows.map(snapDoc),empty:!rows.length,size:rows.length};}
    async set(data,opts={}){const id=String(this.id||crypto.randomUUID());let payload=clone(data||{});if(this.col==='profiles'&&!opts.merge){const {data:sessionData}=await sb.auth.getSession();if(!sessionData.session){const {error:rpcError}=await sb.rpc('mha_create_profile_request',{p_user_id:id,p_email:payload.email,p_requested_role:payload.requestedRole||'booker',p_display_name:payload.displayName||null});if(rpcError)throw rpcError;return {id};}}if(opts.merge){const old=await this.get().catch(()=>({exists:false,data:()=>({})}));payload={...(old.exists?old.data():{}),...payload};}const {error}=await sb.from('mha_documents').upsert({collection:this.col,id,data:payload,updated_at:stamp()},{onConflict:'collection,id'});if(error)throw error;return {id};}
    async add(data){const id=crypto.randomUUID();await this.doc(id).set(data);return {id};}
    async update(data){const old=await this.get();if(!old.exists)throw new Error(`Record ${this.id} does not exist in ${this.col}`);const current=old.data(),next={...current};for(const [k,v] of Object.entries(data||{})){if(v&&typeof v==='object'&&v.__mhaIncrement!==undefined)next[k]=Number(current[k]||0)+Number(v.__mhaIncrement);else next[k]=v;}return this.set(next);}
    async delete(){const {error}=await sb.from('mha_documents').delete().eq('collection',this.col).eq('id',String(this.id));if(error)throw error;}
  }
  const db={collection:n=>new Query(n),batch:()=>{const ops=[];return {set:(r,d,o)=>ops.push(()=>r.set(d,o)),update:(r,d)=>ops.push(()=>r.update(d)),delete:r=>ops.push(()=>r.delete()),commit:async()=>{for(const f of ops)await f();return true;}};}};
  db.enablePersistence=async()=>{};
  const auth={
    onAuthStateChanged(cb){let live=true,initialDelivered=false,lastUid=null;const {data:{subscription}}=sb.auth.onAuthStateChange((_e,s)=>{if(!live)return;if(_e==='PASSWORD_RECOVERY'){window.__mhaRecovery=true;cb(mapUser(s?.user));return;}/* TOKEN_REFRESHED can fire when a mobile browser returns from Gallery. Re-rendering the app here destroys the unsaved form and sends the user to Dashboard. Only auth-state transitions may trigger the app router. */if(_e==='INITIAL_SESSION'){if(initialDelivered)return;initialDelivered=true;lastUid=s?.user?.id||null;cb(mapUser(s?.user));return;}if(_e==='SIGNED_IN'||_e==='SIGNED_OUT'||_e==='USER_UPDATED'){const nextUid=s?.user?.id||null;/* A mobile gallery can resume auth with SIGNED_IN for the SAME user. Ignore it so the active form is not destroyed. */if(nextUid===lastUid)return;lastUid=nextUid;cb(mapUser(s?.user));}});return()=>{live=false;subscription.unsubscribe();}},
    async signInWithEmailAndPassword(email,password){const {data,error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;return {user:mapUser(data.user)};},
    async createUserWithEmailAndPassword(email,password,displayName=''){const {data,error}=await sb.auth.signUp({email,password,options:{data:{display_name:displayName||email.split('@')[0]}}});if(error)throw error;return {user:mapUser(data.user),session:!!data.session};},
    async resetPasswordForEmail(email,redirectTo){const target=redirectTo||`${window.location.origin}${window.location.pathname}`;const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:target});if(error)throw error;},
    async sendEmailOtp(email){const {error}=await sb.auth.signInWithOtp({email,options:{shouldCreateUser:true}});if(error)throw error;},
    async verifyEmailOtp(email,token){const {data,error}=await sb.auth.verifyOtp({email,token,type:'email'});if(error)throw error;return {user:mapUser(data.user),session:!!data.session};},
    activeLoginRequestId(){
      try{const key='mha_active_login_request';let id=localStorage.getItem(key)||'';if(!id){id=sessionStorage.getItem(key)||'';if(id)localStorage.setItem(key,id);}return id;}
      catch(_){try{return sessionStorage.getItem('mha_active_login_request')||''}catch(__){return '';}}
    },
    async createLoginRequest(requestedRole,displayName){
      const {data,error}=await sb.rpc('mha_create_login_request',{p_requested_role:requestedRole,p_display_name:displayName});
      if(error)throw new Error('Main Owner approval request could not be created: '+(error.message||String(error)));
      const row=Array.isArray(data)?data[0]:data;
      const id=row&&typeof row==='object'?(row.id||row.request_id||row.login_request_id):row;
      if(!id)throw new Error('Supabase verified the email but returned no login request ID. Check the mha_create_login_request SQL function and its return value.');
      try{localStorage.setItem('mha_active_login_request',String(id));sessionStorage.setItem('mha_active_login_request',String(id))}catch(_){try{sessionStorage.setItem('mha_active_login_request',String(id))}catch(__){}}
      return {id:String(id)};
    },
    async getLoginRequest(requestId){
      const {data,error}=await sb.rpc('mha_get_login_request',{p_request_id:requestId});
      if(error)throw new Error('Could not check the Main Owner approval status: '+(error.message||String(error)));
      const row=Array.isArray(data)?data[0]:data;
      return row?.request||row||null;
    },
    async listLoginRequests(){
      const {data,error}=await sb.rpc('mha_list_login_requests');
      if(error)throw error;
      return Array.isArray(data)?data:(Array.isArray(data?.requests)?data.requests:[]);
    },
    async approveLoginRequest(requestId){
      const {data,error}=await sb.rpc('mha_approve_login_request',{p_request_id:requestId});
      if(error)throw error;
      return data;
    },
    async rejectLoginRequest(requestId){
      const {data,error}=await sb.rpc('mha_reject_login_request',{p_request_id:requestId});
      if(error)throw error;
      return data;
    },
    async disableLoginRequest(requestId){
      const {data,error}=await sb.rpc('mha_disable_login_request',{p_request_id:requestId});
      if(error)throw error;
      return data;
    },
    async setOrderLockPassword(password){
      const {data,error}=await sb.rpc('mha_set_order_lock_password',{p_password:password});
      if(error)throw error;
      return data;
    },
    async verifyOrderLockPassword(password){
      const {data,error}=await sb.rpc('mha_verify_order_lock_password',{p_password:password});
      if(error)throw error;
      return data===true;
    },
    async hasOrderLockPassword(){
      const {data,error}=await sb.rpc('mha_has_order_lock_password');
      if(error)throw error;
      return data===true;
    },
    async endLoginRequest(){
      const id=this.activeLoginRequestId();
      if(id){try{await sb.rpc('mha_end_login_request',{p_request_id:id})}catch(e){console.warn('Could not close MHA login request:',e)}}
      try{localStorage.removeItem('mha_active_login_request')}catch(_){}
      try{sessionStorage.removeItem('mha_active_login_request')}catch(_){}
    },
    async signInWithEmailLink(email,redirectTo){const target=redirectTo||`${window.location.origin}${window.location.pathname}`;const {error}=await sb.auth.signInWithOtp({email,options:{emailRedirectTo:target,shouldCreateUser:false}});if(error)throw error;},
    async updatePassword(password){const {error}=await sb.auth.updateUser({password});if(error)throw error;},
    async signOut(){await this.endLoginRequest();const {error}=await sb.auth.signOut();if(error)throw error;},
    async currentUser(){const {data}=await sb.auth.getUser();return mapUser(data.user);}
  };
  window.mhaUploadProductImage=async(file,productId)=>{
    if(!file)throw new Error('Choose a product image first.');
    if(file.size>4*1024*1024)throw new Error('Image is larger than 4 MB. Choose a smaller image.');
    const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
    const mime=file.type||({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif'}[ext]||'');
    if(!mime.startsWith('image/'))throw new Error('This image format is not supported. Use JPG, PNG or WEBP.');
    const {data:userData,error:userError}=await sb.auth.getUser();
    if(userError)throw new Error('Could not verify your MHA login: '+(userError.message||userError));
    if(!userData?.user?.id)throw new Error('Your MHA session has expired. Sign in again, then upload the image.');
    const path=`${userData.user.id}/${String(productId).replace(/[^a-zA-Z0-9_-]/g,'_')}-${crypto.randomUUID()}.${ext}`;
    const {error}=await sb.storage.from('mha-product-images').upload(path,file,{cacheControl:'3600',upsert:false,contentType:mime});
    if(error){const raw=error.message||String(error);if(/bucket not found|not found/i.test(raw))throw new Error('Product image storage is not set up in this Supabase project. Admin must run MHA_PRODUCT_IMAGE_STORAGE_SETUP.sql once in Supabase SQL Editor, then retry.');if(/row-level security|permission denied|not allowed/i.test(raw))throw new Error('Image upload permission is missing. Admin must run MHA_PRODUCT_IMAGE_STORAGE_SETUP.sql in Supabase SQL Editor.');throw new Error('Image upload failed: '+raw)}
    const {data}=sb.storage.from('mha-product-images').getPublicUrl(path);
    if(!data?.publicUrl)throw new Error('Image uploaded but its public URL could not be created.');
    return data.publicUrl;
  };
  window.supabaseClient=sb;
  window.firebase={apps:[{}],auth:()=>auth,firestore:()=>db};
  window.firebase.firestore.FieldValue={serverTimestamp:stamp,increment:n=>({__mhaIncrement:Number(n||0)})};
})();
