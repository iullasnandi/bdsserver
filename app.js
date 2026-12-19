const $ = (s) => document.querySelector(s);
const districts = {
  "ঢাকা": ["ঢাকা","গাজীপুর","গোপালগঞ্জ","কিশোরগঞ্জ","মাদারীপুর","মানিকগঞ্জ","মুন্সিগঞ্জ","নারায়ণগঞ্জ","নরসিংদী","রাজবাড়ী","শরীয়তপুর","টাঙ্গাইল","ফরিদপুর"],
  "চট্টগ্রাম": ["চট্টগ্রাম","কক্সবাজার","কুমিল্লা","খাগড়াছড়ি","চাঁদপুর","নোয়াখালী","ফেনী","ব্রাহ্মণবাড়িয়া","রাঙ্গামাটি","লক্ষ্মীপুর","বান্দরবান"],
  "রাজশাহী": ["রাজশাহী","বগুড়া","জয়পুরহাট","নওগাঁ","নাটোর","চাঁপাইনবাবগঞ্জ","পাবনা","সিরাজগঞ্জ"],
  "খুলনা": ["খুলনা","কুষ্টিয়া","চুয়াডাঙ্গা","ঝিনাইদহ","যশোর","নড়াইল","বাগেরহাট","মাগুরা","মেহেরপুর","সাতক্ষীরা"],
  "বরিশাল": ["বরিশাল","ভোলা","ঝালকাঠি","পটুয়াখালী","পিরোজপুর","বরগুনা"],
  "সিলেট": ["সিলেট","মৌলভীবাজার","হবিগঞ্জ","সুনামগঞ্জ"],
  "রংপুর": ["রংপুর","দিনাজপুর","গাইবান্ধা","কুড়িগ্রাম","লালমনিরহাট","নীলফামারী","পঞ্চগড়","ঠাকুরগাঁও"],
  "ময়মনসিংহ": ["ময়মনসিংহ","জামালপুর","নেত্রকোণা","শেরপুর"]
};
Object.keys(districts).forEach(d => $("#division").add(new Option(d,d)));
$("#division").addEventListener("change", e => {
  const sel=$("#district"); sel.innerHTML='<option value="">জেলা নির্বাচন করুন</option>';
  (districts[e.target.value]||[]).forEach(d=>sel.add(new Option(d,d)));
  sel.disabled=!e.target.value;
});
$("#year").textContent=new Date().getFullYear();
const ready = window.SUPABASE_URL && window.SUPABASE_ANON_KEY &&
  !window.SUPABASE_URL.startsWith("YOUR_") && !window.SUPABASE_ANON_KEY.startsWith("YOUR_");
let supabaseClient=null;
if(ready && window.supabase) supabaseClient=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY);
else $("#setupNote").textContent="Supabase কনফিগারেশন বাকি: config.js ফাইলে Project URL ও anon key বসান।";
function show(msg,type=""){const el=$("#message");el.textContent=msg;el.className="message "+type}
$("#registerTab").onclick=()=>{ $("#registerForm").classList.remove("hidden");$("#loginForm").classList.add("hidden");$("#registerTab").classList.add("active");$("#loginTab").classList.remove("active");show("") };
$("#loginTab").onclick=()=>{ $("#loginForm").classList.remove("hidden");$("#registerForm").classList.add("hidden");$("#loginTab").classList.add("active");$("#registerTab").classList.remove("active");show("") };
$("#registerForm").addEventListener("submit",async e=>{
  e.preventDefault(); if(!supabaseClient)return show("Supabase URL ও anon key আগে config.js-এ বসান।","error");
  const f=new FormData(e.currentTarget), v=Object.fromEntries(f.entries());
  if(v.password!==v.confirm_password)return show("দুটি পাসওয়ার্ড মিলছে না।","error");
  const btn=e.currentTarget.querySelector("button");btn.disabled=true;show("অ্যাকাউন্ট তৈরি হচ্ছে...");
  try{
    const {data,error}=await supabaseClient.auth.signUp({email:v.email,password:v.password,options:{data:{
      full_name:v.full_name,date_of_birth:v.date_of_birth,gender:v.gender,blood_group:v.blood_group,
      division:v.division,district:v.district,upazila:v.upazila,phone:v.phone
    }}});
    if(error)throw error;
    show(data.session?"নিবন্ধন সফল! আপনি লগইন করেছেন।":"নিবন্ধন অনুরোধ সফল। ইমেইলে verification link এলে সেটি নিশ্চিত করুন।","success");
    e.currentTarget.reset();$("#district").disabled=true;$("#district").innerHTML='<option value="">আগে বিভাগ নির্বাচন করুন</option>';
  }catch(err){show(err.message||"নিবন্ধন করা যায়নি।","error")}finally{btn.disabled=false}
});
$("#loginForm").addEventListener("submit",async e=>{
  e.preventDefault();if(!supabaseClient)return show("Supabase URL ও anon key আগে config.js-এ বসান।","error");
  const f=new FormData(e.currentTarget),btn=e.currentTarget.querySelector("button");btn.disabled=true;show("লগইন হচ্ছে...");
  try{const {error}=await supabaseClient.auth.signInWithPassword({email:f.get("email"),password:f.get("password")});if(error)throw error;show("লগইন সফল হয়েছে!","success");}
  catch(err){show(err.message||"লগইন করা যায়নি।","error")}finally{btn.disabled=false}
});
