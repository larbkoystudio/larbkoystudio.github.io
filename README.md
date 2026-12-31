# larbkoystudio.github.io

เว็บของ LarbKoy Studio (ลาบก้อย สตูดิโอ): https://larbkoystudio.github.io

ไฟล์ทุกอย่างใน repo นี้เป็น**สาธารณะ** ห้ามใส่รหัสผ่านหรือไฟล์ส่วนตัว ทุกครั้งที่ push ขึ้น `main` เว็บจะอัปเดตเอง ไม่มีขั้นตอน build

## เพิ่มเกม
เกมทุกเกมรวมถึงเกมจาก workshop อยู่ในหน้าแรก อ่านรายการจาก `games.js` (วิธีกรอกอยู่ต้นไฟล์) ปุ่มหัวใจขึ้นให้เอง
1. ใส่ภาพปก 800x500 ใน `covers/` (เกมจาก workshop ใส่ใน `workshop/covers/`)
2. เพิ่มรายการใน `games.js`
3. ถ้าจะฝากตัวเกมไว้ที่นี่ ให้วางไฟล์เว็บ (มี `index.html`) ใน `games/<ชื่อเกม>/` หรือ `workshop/games/<ชื่อเกม>/` ถ้ามาจาก workshop ไฟล์ละไม่เกิน 100 MB และทั้งเว็บไม่ควรเกิน 1 GB
4. เกมจาก workshop ใส่ `group` เป็นเลขกลุ่ม จะไปอยู่หัวข้อ "เกมจากไอเดียน้อง ๆ" ใช้ชื่อเล่นหรือชื่อกลุ่มแทนชื่อจริงของนักเรียน

## ปุ่มเต็มจอและติดตั้งลงมือถือ
เกมที่ฝากไว้ในเว็บนี้ (8 เกมจากไอเดียน้อง ๆ) ใช้ `game-app.js` กับ `sw.js` ร่วมกัน เกมใหม่ต้องมี
1. `manifest.webmanifest` และ `icon-180.png`, `icon-192.png`, `icon-512.png` ในโฟลเดอร์เกม ก๊อปจากเกมอื่นแล้วแก้ `id` (ห้ามซ้ำและห้ามเปลี่ยนทีหลัง) ชื่อ คำอธิบาย และสี
2. บรรทัด `<link rel="manifest" ...>` ใน `<head>` ก๊อปทั้งบรรทัดจากเกมอื่น
3. บรรทัด `<script src=".../game-app.js" ...>` ก่อนบรรทัด GoatCounter ความหมายของ `data-*` อยู่ต้นไฟล์ `game-app.js`

- ถ้านำเกมเวอร์ชันใหม่จาก Claude Artifact มาลงทับ ต้องคงบรรทัดในข้อ 2 และ 3 และ `<style>` ที่อยู่เหนือข้อ 3 ไว้
- `sw.js` ทำให้เล่นได้ตอนไม่มีเน็ต ตอนมีเน็ตโหลดไฟล์ล่าสุดเสมอ แก้เกมแล้ว push ได้ตามปกติ ห้ามย้ายหรือลบ `sw.js`
- iPhone ไม่มีคำสั่งเต็มจอสำหรับเว็บ ปุ่มจึงบอกวิธีเพิ่มลงหน้าจอโฮมแทน

## เพิ่มภาพกิจกรรม workshop
แท็บ Workshop คือ https://larbkoystudio.github.io/activities/ อ่านรายการจาก `workshops.js`
1. ย่อภาพให้กว้างราว 1600 px แล้วใส่ใน `activities/photos/` แล้วเพิ่มใน `photos` ของ `workshops.js`
2. เว็บเป็นสาธารณะ ก่อนลงภาพที่เห็นหน้านักเรียนต้องได้รับอนุญาตจากโรงเรียนหรือผู้ปกครอง

`workshop/index.html` เป็นหน้าส่งต่อไปหน้าแรก ห้ามลบ เพราะป้าย QR และลิงก์ที่แจกไปแล้วชี้มาที่นี่

## สถิติผู้เข้าชม
ดูที่ https://larbkoystudio.goatcounter.com หน้าเว็บหรือเกมใหม่ทุกหน้าต้องใส่บรรทัดนี้ก่อน `</body>` จึงจะถูกนับ
```html
<script data-goatcounter="https://larbkoystudio.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
```
- ปุ่มหัวใจนับเป็น `like-<id>` และการกดเกมในหน้าแรกนับเป็น `play-<id>` ตาม `id` ใน `games.js` อย่าเปลี่ยน id ไม่งั้นยอดเริ่มใหม่
- คนที่มาจากป้าย QR หรือลิงก์ `/workshop/` เดิม ขึ้นเป็นที่มา `workshop-link` ของหน้า `/`
- ไม่นับเครื่องตัวเอง: เปิด https://larbkoystudio.github.io/#toggle-goatcounter หนึ่งครั้งในแต่ละเบราว์เซอร์

## ภาพหน้าปก
`covers/hero.webp` และ `covers/og.png` สร้างจาก `tools/cover/` ใน repo `game-tutor`

## บทความ Scratch
`scratch/cat-fish/` และ `games/cat-fish/` สร้างจาก repo `game-tutor` อย่าแก้ .sb3, PDF, `slides/`, `slides.js` ที่นี่โดยตรง

© 2026 LarbKoy Studio
