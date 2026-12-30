import {initializeApp} from './sdk/firebase-app.js'
import {getAuth,GoogleAuthProvider,signInWithPopup,signOut,browserSessionPersistence,setPersistence} from './sdk/firebase-auth.js'
import {getFirestore,doc,collection,getDocsFromServer,getDocFromServer,setDoc,deleteDoc,updateDoc,query,where,serverTimestamp,onSnapshot,writeBatch} from './sdk/firebase-firestore.js'
const config=await fetch('./firebase-config.json').then(r=>r.json())
const app=initializeApp(config),auth=getAuth(app),db=getFirestore(app)
const col=n=>collection(db,'decks','haima',n),ref=(n,k)=>doc(col(n),k)
await setPersistence(auth,browserSessionPersistence)
await auth.authStateReady()
export const known=()=>!!auth.currentUser
export async function connect(refresh,revoke){
 const user=auth.currentUser||(await signInWithPopup(auth,new GoogleAuthProvider())).user
 const uid=user.uid,email=user.email.toLowerCase()
 const own=n=>query(col(n),where('uid','==',uid))
 let admin=false,part=4,initialMembers=[]
 try{initialMembers=(await getDocsFromServer(col('members'))).docs.map(d=>d.data());admin=true}
 catch(e){
  if(e.code!=='permission-denied')throw e
  const member=await getDocFromServer(ref('members',email))
  if(!member.exists()){await signOut(auth);throw Error('這個帳號未列入組員名單，請聯絡翔宇。')}
  part=member.data().part
 }
 const stops=[], rows=s=>s.docs.map(d=>({...d.data(),id:d.id}))
 const account={uid,email,admin,part,drafts:{},requests:[],members:initialMembers,
  save:async d=>{const r=ref('drafts',uid+'_'+d.key)
   if(!d.remove)return setDoc(r,{...d,uid,email,at:serverTimestamp()})
   if((await getDocsFromServer(own('drafts'))).docs.some(v=>v.id===r.id))await deleteDoc(r)
  },
  send:(d,id)=>setDoc(ref('requests',id),{...d,uid,email,at:serverTimestamp(),state:'pending',reply:'',final:''}),
  decide:(id,data)=>updateDoc(ref('requests',id),{...data,reviewed:serverTimestamp()}),
  roster:async addresses=>{
   const batch=writeBatch(db)
   for(const m of account.members)if(!addresses.includes(m.email))batch.delete(ref('members',m.email))
   addresses.forEach((v,i)=>{if(v)batch.set(ref('members',v),{email:v,part:i+1,at:serverTimestamp()})})
   await batch.commit()
   account.members=addresses.flatMap((email,i)=>email?[{email,part:i+1}]:[])
  },
  logout:async()=>{stops.forEach(stop=>stop());await signOut(auth)}
 }
 for(const d of rows(await getDocsFromServer(own('drafts'))))account.drafts[d.key]=d
 function watch(q,k){
  stops.push(onSnapshot(q,{includeMetadataChanges:true},s=>{
   if(s.metadata.hasPendingWrites)return
   account[k]=rows(s).sort((a,b)=>b.at?.seconds-a.at?.seconds);refresh()
  },revoke))
 }
 if(admin)watch(col('members'),'members')
 else stops.push(onSnapshot(ref('members',email),d=>{if(!d.exists())revoke()},revoke))
 watch(admin?col('requests'):own('requests'),'requests')
 return account
}
