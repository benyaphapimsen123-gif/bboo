const app=document.getElementById("app");
const KEY="bathroom_guardian_v2";
const STATUSES=["รอตรวจสอบ","กำลังตรวจสอบ","กำลังแก้ไข","แก้ไขแล้ว","ปิดงาน"];

function fresh(){return {points:0,reports:[]}}
function getDB(){try{return JSON.parse(localStorage.getItem(KEY))||fresh()}catch(e){return fresh()}}
function saveDB(d){localStorage.setItem(KEY,JSON.stringify(d))}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]))}
function toast(msg){const x=document.createElement("div");x.className="toast";x.textContent=msg;document.body.appendChild(x);setTimeout(()=>x.remove(),2800)}
function now(){return new Date().toLocaleString("th-TH")}
function statusBadge(s){return `<span class="badge s${STATUSES.indexOf(s)}">${esc(s)}</span>`}
function topbar(){return `<div class="top"><div class="topin"><div class="logo">🚻 Bathroom <b>Guardian</b></div><button class="btn light" onclick="logout()">ออกจากระบบ</button></div></div>`}
function logout(){sessionStorage.removeItem("bg_role");showLogin()}
function role(){return sessionStorage.getItem("bg_role")}
function showLogin(){
app.innerHTML=`<div class="login"><div class="loginbox">
<h1>🚻 Bathroom Guardian</h1><p class="muted">เวอร์ชัน V2 สำหรับ Acode</p>
<label>เลือกบทบาท</label><select id="loginRole"><option value="reporter">ผู้รายงาน</option><option value="staff">เจ้าหน้าที่</option></select>
<label>รหัสทดลอง</label><input id="loginPass" type="password" value="1234">
<button class="btn primary" style="width:100%;margin-top:16px" onclick="doLogin()">เข้าสู่ระบบ</button>
<div class="notice small">รหัสทดลองทั้งสองบทบาทคือ <b>1234</b></div>
</div></div>`;
}
function doLogin(){
if(document.getElementById("loginPass").value!=="1234")return toast("รหัสทดลองคือ 1234");
sessionStorage.setItem("bg_role",document.getElementById("loginRole").value);
role()==="staff"?staffHome():reporterHome();
}
function guardianLevel(p){
if(p>=500)return[5,"ผู้พิทักษ์ห้องน้ำ",500];
if(p>=300)return[4,"ผู้พิทักษ์ขั้นสูง",500];
if(p>=150)return[3,"ผู้พิทักษ์ประจำพื้นที่",300];
if(p>=50)return[2,"ผู้พิทักษ์มือใหม่",150];
return[1,"ผู้สังเกตการณ์",50];
}
function reporterHome(){
const d=getDB(),p=d.points,[lv,name,next]=guardianLevel(p),pct=Math.min(100,Math.round(p/next*100));
app.innerHTML=topbar()+`<main class="wrap">
<section class="hero"><h1>ช่วยกันดูแลห้องน้ำให้ดีขึ้น</h1><p class="muted">พบปัญหาเมื่อไร รายงานได้ทันที และติดตามงานได้จนกว่าจะเสร็จ</p><button class="btn primary" onclick="reportForm()">＋ แจ้งปัญหาห้องน้ำ</button></section>
<div class="grid g2">
<div class="card"><h2>🏅 ผู้พิทักษ์ห้องน้ำ</h2><h3>ระดับ ${lv} · ${name}</h3><p><b>${p}</b> คะแนน</p><div class="progress"><i style="width:${pct}%"></i></div><p class="small muted">${p>=500?"ถึงระดับสูงสุดแล้ว":`อีก ${next-p} คะแนนเพื่อระดับถัดไป`}</p></div>
<div class="card"><h2>📋 สรุปของฉัน</h2><div class="stat">${d.reports.length}</div><p class="muted">รายงานทั้งหมด</p><button class="btn light" onclick="myReports()">ดูรายงานทั้งหมด</button></div>
</div>
<div class="card"><h2>รายงานล่าสุด</h2>${renderReportRows(d.reports)}</div>
</main>`;
}
function renderReportRows(rows){
if(!rows.length)return `<div class="empty">ยังไม่มีรายงาน<br><button class="btn primary" style="margin-top:12px" onclick="reportForm()">แจ้งปัญหาแรก</button></div>`;
return rows.slice().reverse().map(r=>`<div class="row click" onclick="reportDetail(${r.id})"><div><b>${esc(r.code)}</b><div class="small muted">อาคาร ${r.building} · ชั้น ${r.floor} · ${esc(r.bathroom)}</div><div class="small">${esc(r.problem)}</div></div>${statusBadge(r.status)}</div>`).join("");
}
function reportForm(){
app.innerHTML=topbar()+`<main class="wrap"><div class="card">
<h1>แจ้งปัญหาห้องน้ำ</h1><p class="muted">กรอกข้อมูลแล้วกดส่งรายงานได้เลย</p>
<div class="formgrid"><div><label>อาคาร</label><select id="building">${Array.from({length:10},(_,i)=>`<option value="${i+1}">อาคาร ${i+1}</option>`).join("")}</select></div>
<div><label>ชั้น</label><select id="floor">${Array.from({length:5},(_,i)=>`<option value="${i+1}">ชั้น ${i+1}</option>`).join("")}</select></div></div>
<label>ห้องน้ำ</label><input id="bathroom" placeholder="เช่น ห้องน้ำชาย / ห้องน้ำหญิง / ห้องน้ำใกล้ห้องสมุด">
<label>ปัญหาที่พบ</label><textarea id="problem" placeholder="อธิบายปัญหาที่พบด้วยภาษาของคุณเอง เช่น ก๊อกน้ำรั่ว ไฟไม่ติด น้ำไม่ไหล..." ></textarea>
<div style="margin-top:15px"><button class="btn primary" onclick="submitReport()">ส่งรายงาน</button> <button class="btn light" onclick="reporterHome()">ยกเลิก</button></div>
</div></main>`;
}
function submitReport(){
const b=document.getElementById("building").value,f=document.getElementById("floor").value,bath=document.getElementById("bathroom").value.trim(),prob=document.getElementById("problem").value.trim();
if(!bath)return toast("กรุณาระบุห้องน้ำ");
if(!prob)return toast("กรุณาระบุปัญหาที่พบ");
const d=getDB(),code="WC-"+String(Date.now()).slice(-7),t=now();
const r={id:Date.now(),code,building:b,floor:f,bathroom:bath,problem:prob,status:"รอตรวจสอบ",created:t,updates:[{status:"รอตรวจสอบ",message:"ผู้รายงานส่งปัญหาแล้ว รอเจ้าหน้าที่ตรวจสอบ",time:t}]};
d.reports.push(r);d.points+=10;saveDB(d);showSuccess(r);
}
function showSuccess(r){
app.innerHTML=topbar()+`<main class="wrap"><div class="card success"><div class="big">✅</div><h1>ส่งรายงานสำเร็จ!</h1><p>ขอบคุณที่ช่วยดูแลห้องน้ำ</p><h2>+10 คะแนนผู้พิทักษ์ห้องน้ำ</h2><div class="notice"><b>หมายเลขรายงาน</b><br>${esc(r.code)}<br><span class="small">คุณสามารถติดตามความคืบหน้าได้ตลอดเวลา</span></div><button class="btn primary" onclick="reportDetail(${r.id})">ดูความคืบหน้า</button> <button class="btn light" onclick="reporterHome()">กลับหน้าแรก</button></div></main>`;
}
function myReports(){
const d=getDB();app.innerHTML=topbar()+`<main class="wrap"><button class="btn light" onclick="reporterHome()">← กลับ</button><div class="card" style="margin-top:15px"><h1>รายงานของฉัน</h1>${renderReportRows(d.reports)}</div></main>`;
}
function reportDetail(id){
const r=getDB().reports.find(x=>x.id===id);if(!r)return toast("ไม่พบรายงาน");
app.innerHTML=topbar()+`<main class="wrap"><button class="btn light" onclick="reporterHome()">← กลับ</button><div class="card" style="margin-top:15px">
<h1>${esc(r.code)}</h1><p><b>อาคาร ${r.building} · ชั้น ${r.floor}</b></p><p><b>ห้องน้ำ:</b> ${esc(r.bathroom)}</p><p><b>ปัญหา:</b> ${esc(r.problem)}</p>${statusBadge(r.status)}
<h2 style="margin-top:28px">📍 ความคืบหน้า</h2><div class="timeline">${r.updates.map(u=>`<div class="event"><b>${esc(u.status)}</b><div>${esc(u.message)}</div><div class="small muted">${esc(u.time)}</div></div>`).join("")}</div></div></main>`;
}
function staffHome(){
const d=getDB(),rows=d.reports,open=rows.filter(r=>!["แก้ไขแล้ว","ปิดงาน"].includes(r.status)).length,done=rows.length-open;
const problems={};rows.forEach(r=>problems[r.problem]=(problems[r.problem]||0)+1);
const buildings={};rows.forEach(r=>buildings[r.building]=(buildings[r.building]||0)+1);
app.innerHTML=topbar()+`<main class="wrap"><section class="hero"><h1>🧑‍💼 Dashboard เจ้าหน้าที่</h1><p class="muted">จัดการรายงานและติดตามงานซ่อมบำรุง</p></section>
<div class="grid g4"><div class="card"><div class="stat">${rows.length}</div><div class="muted">รายงานทั้งหมด</div></div><div class="card"><div class="stat">${open}</div><div class="muted">กำลังดำเนินการ</div></div><div class="card"><div class="stat">${done}</div><div class="muted">แก้ไขแล้ว</div></div><div class="card"><div class="stat">${rows.filter(r=>r.status==="รอตรวจสอบ").length}</div><div class="muted">รอตรวจสอบ</div></div></div>
<div class="grid g2"><div class="card"><h2>📊 ปัญหาที่พบบ่อย</h2>${renderStats(problems)}</div><div class="card"><h2>🏢 รายงานตามอาคาร</h2>${renderStats(buildings,"อาคาร ")}</div></div>
<div class="card"><h2>🚨 รายงานทั้งหมด</h2>${rows.length?rows.slice().reverse().map(r=>`<div class="row click" onclick="staffDetail(${r.id})"><div><b>${esc(r.code)}</b><div class="small muted">อาคาร ${r.building} · ชั้น ${r.floor} · ${esc(r.problem)}</div></div>${statusBadge(r.status)}</div>`).join(""):"<div class='empty'>ยังไม่มีรายงานจากผู้ใช้งาน</div>"}</div>
</main>`;
}
function renderStats(obj,prefix=""){
const a=Object.entries(obj).sort((x,y)=>y[1]-x[1]);if(!a.length)return `<div class="empty">ยังไม่มีข้อมูล</div>`;
const max=Math.max(...a.map(x=>x[1]));
return a.slice(0,8).map(x=>`<div style="margin:12px 0"><div style="display:flex;justify-content:space-between;gap:8px"><span>${esc(prefix+x[0])}</span><b>${x[1]}</b></div><div class="progress"><i style="width:${x[1]/max*100}%"></i></div></div>`).join("");
}
function staffDetail(id){
const r=getDB().reports.find(x=>x.id===id);if(!r)return;
app.innerHTML=topbar()+`<main class="wrap"><button class="btn light" onclick="staffHome()">← กลับ Dashboard</button><div class="card" style="margin-top:15px">
<h1>${esc(r.code)}</h1><p><b>สถานที่:</b> อาคาร ${r.building} · ชั้น ${r.floor} · ${esc(r.bathroom)}</p><p><b>ปัญหา:</b> ${esc(r.problem)}</p>
<label>เปลี่ยนสถานะงาน</label><select id="newStatus">${STATUSES.map(s=>`<option ${s===r.status?"selected":""}>${s}</option>`).join("")}</select>
<label>ข้อความความคืบหน้า</label><textarea id="updateMessage" placeholder="เช่น ตรวจสอบพื้นที่แล้ว / ส่งต่อฝ่ายช่าง / เปลี่ยนอะไหล่เรียบร้อย"></textarea>
<button class="btn primary" onclick="saveUpdate(${id})">บันทึกและส่งความคืบหน้า</button>
<h2 style="margin-top:28px">📍 Timeline</h2><div class="timeline">${r.updates.map(u=>`<div class="event"><b>${esc(u.status)}</b><div>${esc(u.message)}</div><div class="small muted">${esc(u.time)}</div></div>`).join("")}</div></div></main>`;
}
function saveUpdate(id){
const msg=document.getElementById("updateMessage").value.trim();if(!msg)return toast("กรุณาเขียนความคืบหน้า");
const d=getDB(),r=d.reports.find(x=>x.id===id),t=now();r.status=document.getElementById("newStatus").value;r.updates.push({status:r.status,message:msg,time:t});saveDB(d);toast("อัปเดตงานและแจ้งผู้รายงานแล้ว");staffDetail(id);
}
if(role()==="reporter")reporterHome();else if(role()==="staff")staffHome();else showLogin();