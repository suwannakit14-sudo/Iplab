const $ = (id) => document.getElementById(id);
const API = { ipv4: "https://api.ipify.org?format=json", ipv6: "https://api6.ipify.org?format=json", geo: "https://ipwho.is/" };

function setText(id, value) { $(id).textContent = value ?? "—"; }
function toast(message) { const el=$("toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),2100); }
async function fetchJson(url, options={}) {
  const response = await fetch(url, { ...options, headers: { Accept:"application/json", ...(options.headers||{}) } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
function browserInfo() {
  const ua=navigator.userAgent;
  let browser="ไม่ทราบ";
  if (/Edg\//.test(ua)) browser="Microsoft Edge";
  else if (/OPR\//.test(ua)) browser="Opera";
  else if (/Chrome\//.test(ua)) browser="Google Chrome";
  else if (/Firefox\//.test(ua)) browser="Mozilla Firefox";
  else if (/Safari\//.test(ua)) browser="Safari";
  let os="ไม่ทราบ";
  if (/Android/.test(ua)) os="Android";
  else if (/iPhone|iPad|iPod/.test(ua)) os="iOS";
  else if (/Windows/.test(ua)) os="Windows";
  else if (/Mac OS/.test(ua)) os="macOS";
  else if (/Linux/.test(ua)) os="Linux";
  setText("browser",browser); setText("os",os);
  setText("screen",`${screen.width} × ${screen.height} (${devicePixelRatio||1}x)`);
  setText("language",navigator.language||"—");
  setText("localTimezone",Intl.DateTimeFormat().resolvedOptions().timeZone||"—");
  setText("online",navigator.onLine?"ออนไลน์":"ออฟไลน์");
}
async function loadNetwork() {
  setText("ipv4","กำลังโหลด…"); setText("ipv6","กำลังโหลด…");
  $("ipv4Status").textContent="กำลังตรวจสอบ"; $("ipv6Status").textContent="กำลังตรวจสอบ";
  const v4=fetchJson(API.ipv4).then(d=>{setText("ipv4",d.ip);$("ipv4Status").textContent="พร้อมใช้งาน";$("ipv4Status").style.color="#8fdbbb";return d.ip;}).catch(()=>{setText("ipv4","ไม่พบ IPv4");$("ipv4Status").textContent="Unavailable";return null;});
  const v6=fetchJson(API.ipv6).then(d=>{setText("ipv6",d.ip);$("ipv6Status").textContent="พร้อมใช้งาน";$("ipv6Status").style.color="#a9b5ff";return d.ip;}).catch(()=>{setText("ipv6","ไม่พบ IPv6");$("ipv6Status").textContent="ไม่รองรับ";return null;});
  const [ip4]=await Promise.all([v4,v6]);
  if(ip4){
    try{
      const d=await fetchJson(`${API.geo}${encodeURIComponent(ip4)}`);
      if(d.success===false) throw new Error(d.message||"Geolocation unavailable");
      setText("country",[d.flag?.emoji,d.country].filter(Boolean).join(" "));
      setText("region",[d.city,d.region].filter(Boolean).join(", "));
      setText("isp",d.connection?.isp||"—");
      setText("org",d.connection?.org||"—");
      setText("asn",d.connection?.asn?`AS${d.connection.asn}`:"—");
      setText("timezone",d.timezone?.id||"—");
    }catch(e){["country","region","isp","org","asn","timezone"].forEach(id=>setText(id,"ไม่สามารถโหลดข้อมูลได้"));}
  }
  setText("lastUpdated",`อัปเดต ${new Date().toLocaleTimeString("th-TH",{hour:"2-digit",minute:"2-digit"})}`);
}
async function copyField(id){const value=$(id).textContent;if(!value||value.startsWith("กำลัง")||value==="—"){toast("ยังไม่มีข้อมูลให้คัดลอก");return;}try{await navigator.clipboard.writeText(value);toast("คัดลอกแล้ว");}catch{toast("เบราว์เซอร์ไม่อนุญาตให้คัดลอก");}}
document.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",()=>copyField(b.dataset.copy)));

$("dnsButton").addEventListener("click",async()=>{
  const domain=$("dnsDomain").value.trim().replace(/^https?:\/\//,"").split("/")[0], type=$("dnsType").value, out=$("dnsResult");
  if(!domain||! /^[a-zA-Z0-9.-]+$/.test(domain)){out.textContent="กรุณากรอกชื่อโดเมนให้ถูกต้อง";return;}
  out.textContent="กำลังค้นหา…";$("dnsButton").disabled=true;
  try{const d=await fetchJson(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=${type}`);out.textContent=d.Answer?.map(x=>`${x.name}  ${x.type}  ${x.data}`).join("\n")||`ไม่พบ record (Status: ${d.Status})`;}
  catch(e){out.textContent="ค้นหาไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";}
  finally{$("dnsButton").disabled=false;}
});
$("lookupButton").addEventListener("click",async()=>{
  const ip=$("lookupIp").value.trim(),out=$("lookupResult");
  if(!ip){out.textContent="กรุณากรอก IP Address";return;}
  out.textContent="กำลังค้นหา…";$("lookupButton").disabled=true;
  try{const d=await fetchJson(`${API.geo}${encodeURIComponent(ip)}`);if(d.success===false)throw new Error(d.message);out.textContent=[`IP: ${d.ip}`,`ประเทศ: ${d.country||"—"}`,`เมือง: ${d.city||"—"}`,`ภูมิภาค: ${d.region||"—"}`,`ISP: ${d.connection?.isp||"—"}`,`องค์กร: ${d.connection?.org||"—"}`,`ASN: ${d.connection?.asn?`AS${d.connection.asn}`:"—"}`].join("\n");}
  catch(e){out.textContent="ไม่พบข้อมูล IP หรือ API ไม่พร้อมใช้งาน";}
  finally{$("lookupButton").disabled=false;}
});
$("pingButton").addEventListener("click",async()=>{
  let url=$("pingUrl").value.trim(),out=$("pingResult");
  try{const u=new URL(url);if(!["http:","https:"].includes(u.protocol))throw new Error();}catch{out.textContent="กรุณากรอก URL ที่ถูกต้อง (http/https)";return;}
  out.textContent="กำลังทดสอบ…";$("pingButton").disabled=true;
  try{const start=performance.now();await fetch(url,{mode:"no-cors",cache:"no-store"});const ms=Math.round(performance.now()-start);out.textContent=`ใช้เวลาประมาณ ${ms} ms\nหมายเหตุ: no-cors ไม่สามารถอ่าน HTTP status ได้`;}
  catch(e){out.textContent="เชื่อมต่อไม่สำเร็จ หรือปลายทางบล็อกคำขอจากเบราว์เซอร์";}
  finally{$("pingButton").disabled=false;}
});
$("uaButton").addEventListener("click",()=>{$("uaResult").textContent=navigator.userAgent;});
$("refreshTop").addEventListener("click",loadNetwork);
$("year").textContent=new Date().getFullYear();
browserInfo();loadNetwork();
window.addEventListener("online",()=>setText("online","ออนไลน์"));
window.addEventListener("offline",()=>setText("online","ออฟไลน์"));