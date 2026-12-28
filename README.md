# larbkoystudio.github.io

เว็บของ LarbKoy Studio (ลาบก้อย สตูดิโอ): https://larbkoystudio.github.io

ไฟล์ทุกอย่างใน repo นี้เป็น**สาธารณะ** ห้ามใส่รหัสผ่านหรือไฟล์ส่วนตัว ทุกครั้งที่ push ขึ้น `main` เว็บจะอัปเดตเอง ไม่มีขั้นตอน build

## เพิ่มเกม
1. ใส่ภาพปก 800x500 ใน `covers/`
2. เพิ่มรายการใน `games.js`
3. ถ้าจะฝากตัวเกมไว้ที่นี่ ให้วางไฟล์เว็บ (มี `index.html`) ใน `games/<ชื่อเกม>/` แล้วใส่ `url: 'games/<ชื่อเกม>/'` ไฟล์ละไม่เกิน 100 MB และทั้งเว็บไม่ควรเกิน 1 GB

## เพิ่ม workshop
หน้า https://larbkoystudio.github.io/workshop/ อ่านรายการจาก `workshops.js` (วิธีกรอกอยู่ต้นไฟล์)
1. ย่อภาพกิจกรรมให้กว้างราว 1600 px แล้วใส่ใน `workshop/photos/`
2. เกมจาก workshop วางใน `workshop/games/<ชื่อเกม>/` และภาพปก 800x500 ใน `workshop/covers/` แล้วเพิ่ม `photos` และ `games` ใน `workshops.js`
3. เว็บเป็นสาธารณะ ก่อนลงภาพที่เห็นหน้านักเรียนต้องได้รับอนุญาตจากโรงเรียนหรือผู้ปกครอง และใช้ชื่อเล่นหรือชื่อกลุ่มแทนชื่อจริง

## สถิติผู้เข้าชม
ดูที่ https://larbkoystudio.goatcounter.com หน้าเว็บหรือเกมใหม่ทุกหน้าต้องใส่บรรทัดนี้ก่อน `</body>` จึงจะถูกนับ
```html
<script data-goatcounter="https://larbkoystudio.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
```
- ปุ่มหัวใจในหน้า workshop นับเป็น `like-<โฟลเดอร์เกม>` อย่าเปลี่ยนชื่อโฟลเดอร์ ไม่งั้นยอดเริ่มใหม่
- ไม่นับเครื่องตัวเอง: เปิด https://larbkoystudio.github.io/#toggle-goatcounter หนึ่งครั้งในแต่ละเบราว์เซอร์

## ภาพหน้าปก
`covers/hero.webp` และ `covers/og.png` สร้างจาก `tools/cover/` ใน repo `game-tutor`

## บทความ Scratch
`scratch/cat-fish/` และ `games/cat-fish/` สร้างจาก repo `game-tutor` อย่าแก้ .sb3, PDF, `slides/`, `slides.js` ที่นี่โดยตรง

© 2026 LarbKoy Studio
