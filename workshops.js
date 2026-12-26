// รายการ workshop ในหน้า workshop/ — เพิ่มครั้งใหม่ = ก๊อปบล็อก { ... }, ไปวางบนสุด แล้วแก้ข้อความ
//   id      ชื่ออังกฤษสั้น ๆ ใช้เป็นลิงก์แชร์: https://larbkoystudio.github.io/workshop/#<id>
//   name    ชื่อ workshop        about  อธิบายสั้น ๆ
//   when    วันที่และสถานที่ (เว้นว่าง '' ได้)
//   links   ปุ่มเอกสารหรือบทเรียน      { name, url }
//   photos  ภาพกิจกรรม ใส่ไฟล์ใน workshop/photos/   { src: 'photos/ชื่อไฟล์.jpg', alt: 'อธิบายภาพ' }
//   games   เกมที่สร้างจาก workshop    { name, by, url, cover }
//           by = ชื่อเล่นหรือชื่อกลุ่ม (เว็บเป็นสาธารณะ อย่าใส่ชื่อจริงของนักเรียน)
//           ลิงก์ scratch.mit.edu/projects/... ดึงภาพปกให้เอง ไม่ต้องใส่ cover
const WORKSHOPS = [
  {
    id: 'cat-fish',
    name: 'สร้างเกมแมวเก็บปลาด้วย Scratch',
    about: 'เริ่มจากไฟล์เริ่มต้นที่ยังไม่มีโค้ด ต่อบล็อกทีละขั้น จนได้เกมที่เล่นได้จริงภายใน 1 คาบ',
    when: '',
    links: [
      { name: 'เปิดบทเรียน', url: '../scratch/cat-fish/' },
      { name: 'โหลดไฟล์เริ่มต้น', url: '../scratch/cat-fish/cat-fish-starter.sb3' },
    ],
    photos: [],
    games: [
      { name: 'แมวเก็บปลา หลบระเบิด', by: 'เกมตัวอย่างของ LarbKoy Studio', url: '../games/cat-fish/', cover: '../covers/cat-fish-slides.webp' },
    ],
  },
];
