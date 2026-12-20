# IP & Network Tools — GitHub Pages

เว็บไซต์ตรวจสอบ Public IPv4/IPv6, ข้อมูล IP/ISP โดยประมาณ และเครื่องมือ DNS Lookup, IP Lookup, HTTP response-time test

## วิธีติดตั้งบน GitHub Pages
1. สร้าง GitHub repository ใหม่ (เช่น `ip-network-tools`)
2. อัปโหลด `index.html`, `style.css`, `script.js` ไว้ที่ root ของ repository
3. ไปที่ **Settings → Pages**
4. เลือก **Deploy from a branch**
5. เลือก branch `main` และ folder `/ (root)` แล้วกด Save
6. รอ GitHub สร้างเว็บไซต์ แล้วเปิด URL ที่แสดงในหน้า Pages

## เปลี่ยนชื่อแบรนด์
แก้ข้อความ `IPLAB` ใน `index.html` ที่ `brandName` และ `footerBrand` ได้ตามต้องการ (หรือแก้ title)

## API ที่ใช้งาน
- api.ipify.org — Public IPv4
- api6.ipify.org — Public IPv6 (อาจไม่รองรับในบางเครือข่าย)
- ipwho.is — IP geolocation / ISP / ASN
- dns.google — DNS-over-HTTPS

เว็บไซต์นี้ไม่มี backend และไม่ได้เก็บข้อมูลผู้ใช้เอง แต่เบราว์เซอร์จะส่งคำขอไปยัง API ภายนอกตามฟีเจอร์ที่เรียกใช้ ควรอ่านนโยบายและข้อกำหนดของ API เหล่านั้นก่อนเปิดให้ใช้งานในวงกว้าง

## ข้อจำกัด
- ตำแหน่งจาก IP เป็นเพียงตำแหน่งโดยประมาณ ไม่ใช่ GPS
- HTTP response-time test ไม่ใช่ ICMP ping และผลขึ้นกับเครือข่าย/CORS/ปลายทาง
- DNS Lookup ใช้ Google DNS-over-HTTPS
- GitHub Pages เป็น static hosting จึงไม่มี server-side ping, traceroute หรือ speed test เต็มรูปแบบ
