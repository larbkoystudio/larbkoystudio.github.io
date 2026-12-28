// รายการ workshop ในหน้า activities/ (แท็บ Workshop) — เพิ่มครั้งใหม่ = ก๊อปบล็อก { ... }, ไปวางบนสุด แล้วแก้ข้อความ
//   id      ชื่ออังกฤษสั้น ๆ ใช้เป็นลิงก์แชร์: https://larbkoystudio.github.io/activities/#<id>
//   name    ชื่อ workshop        about  อธิบายสั้น ๆ
//   when    วันที่และสถานที่ (เว้นว่าง '' ได้)
//   links   ปุ่มเอกสารหรือบทเรียน      { name, url }
//   photos  ภาพกิจกรรม ใส่ไฟล์ใน activities/photos/   { src: 'photos/ชื่อไฟล์.jpg', alt: 'อธิบายภาพ' }
// เกมจาก workshop ใส่ใน games.js (หน้าแรก) ไม่ใช่ที่นี่
const WORKSHOPS = [
  {
    id: 'coding-game',
    name: 'Coding Game สร้างสรรค์',
    about: 'น้อง ๆ เป็นคนคิดเกม แล้วใช้ AI ช่วยสร้างจนเล่นได้จริง',
    when: '',
    links: [],
    photos: [],
  },
];
