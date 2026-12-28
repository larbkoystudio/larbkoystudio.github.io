// รายการ workshop ในหน้า workshop/ — เพิ่มครั้งใหม่ = ก๊อปบล็อก { ... }, ไปวางบนสุด แล้วแก้ข้อความ
//   id      ชื่ออังกฤษสั้น ๆ ใช้เป็นลิงก์แชร์: https://larbkoystudio.github.io/workshop/#<id>
//   name    ชื่อ workshop        about  อธิบายสั้น ๆ
//   when    วันที่และสถานที่ (เว้นว่าง '' ได้)
//   links   ปุ่มเอกสารหรือบทเรียน      { name, url }
//   photos  ภาพกิจกรรม ใส่ไฟล์ใน workshop/photos/   { src: 'photos/ชื่อไฟล์.jpg', alt: 'อธิบายภาพ' }
//   games   เกมที่สร้างจาก workshop    { name, by, url, cover }
//           เกมจาก workshop เก็บใน workshop/games/<ชื่อ>/ และปก 800x500 ใน workshop/covers/
//           by = ชื่อเล่นหรือชื่อกลุ่ม (เว็บเป็นสาธารณะ อย่าใส่ชื่อจริงของนักเรียน)
//           ลิงก์ scratch.mit.edu/projects/... ดึงภาพปกให้เอง ไม่ต้องใส่ cover
// ตัวอย่าง:
//   { id: 'ai-1', name: 'ชื่อ workshop', about: 'อธิบาย', when: 'วันที่ สถานที่', links: [],
//     photos: [{ src: 'photos/1.jpg', alt: 'อธิบายภาพ' }],
//     games: [{ name: 'ชื่อเกม', by: 'กลุ่มสีฟ้า', url: 'games/ชื่อโฟลเดอร์/', cover: 'covers/ชื่อไฟล์.webp' }] },
const WORKSHOPS = [
  {
    id: 'coding-game',
    name: 'Coding Game สร้างสรรค์',
    about: 'เกมที่เล่นได้เลยในเบราว์เซอร์ ทั้งบนคอมพิวเตอร์และมือถือ',
    when: '',
    links: [],
    photos: [],
    games: [
      { name: 'Fish & Gold', by: 'จากไอเดียของน้อง ๆ ใน workshop', url: '../games/fish-and-gold/', cover: '../covers/fish-and-gold.webp' },
      { name: 'ติดเกาะ', by: 'จากไอเดียของน้อง ๆ ใน workshop', url: 'games/stranded-island/', cover: 'covers/stranded-island.webp' },
      { name: 'เกมทำขนมครก', by: 'จากไอเดียของน้อง ๆ ใน workshop', url: 'games/khanom-krok/', cover: 'covers/khanom-krok.webp' },
    ],
  },
];
