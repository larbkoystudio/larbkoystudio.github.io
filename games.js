// รายชื่อเกมบนหน้าแรก — เพิ่มเกมใหม่ = ก๊อปบล็อก { ... }, ไปวางบนสุด แล้วแก้ข้อความ
//   id     ชื่ออังกฤษสั้น ๆ ใช้นับหัวใจ ห้ามซ้ำและอย่าเปลี่ยนทีหลัง ไม่งั้นยอดเริ่มใหม่
//   group  เกมจากไอเดียน้อง ๆ ใส่เลขกลุ่ม เช่น 'กลุ่ม 1' จะไปอยู่หัวข้อ "เกมจากไอเดียน้อง ๆ" ไม่ใส่ = เกมจาก studio
//   name   ชื่อเกม            about  อธิบาย 1 ประโยค
//   url    ลิงก์เปิดเล่น        cover  ภาพปก 800x500 ในโฟลเดอร์ covers/
//   play   เล่นด้วยอะไร
const GAMES = [
  {
    id: 'dadsoline',
    name: 'Dadsoline',
    about: 'เกม 3 มิติของพ่อกับลูกในโรงรถ ประกอบกระบะเองทุกน็อต แล้วขับขึ้นไปดูทะเลหมอก',
    url: 'https://dadsoline.pages.dev/',
    cover: 'covers/dadsoline.webp',
    play: 'WASD กับเมาส์ หรือแตะจอ',
  },
  {
    id: 'fish-and-gold',
    name: 'Fish & Gold',
    group: 'กลุ่ม 1',
    about: 'ปลาทองตัวจิ๋วในคลองใหญ่ กินให้โต หนีให้รอด แล้วไปโค่นพญาชะโด',
    url: 'games/fish-and-gold/',
    cover: 'covers/fish-and-gold.webp',
    play: 'เมาส์ คีย์บอร์ด หรือแตะจอ',
  },
  {
    id: 'stranded-island',
    name: 'ติดเกาะ',
    group: 'กลุ่ม 2',
    about: 'เอาชีวิตรอดบนเกาะร้าง หาของกิน สร้างที่อยู่ แล้วหาทางกลับบ้าน',
    url: 'workshop/games/stranded-island/',
    cover: 'workshop/covers/stranded-island.webp',
    play: 'เมาส์ คีย์บอร์ด หรือแตะจอ',
  },
  {
    id: 'khanom-krok',
    name: 'เกมทำขนมครก',
    group: 'กลุ่ม 4',
    about: 'เปิดร้านขนมครกริมคลอง หยอดแป้ง เสิร์ฟลูกค้า แล้วเก็บเงินแต่งร้าน',
    url: 'workshop/games/khanom-krok/',
    cover: 'workshop/covers/khanom-krok.webp',
    play: 'เมาส์หรือแตะจอ',
  },
  {
    id: 'my-toy-can-fight',
    name: 'Tub-Pu: My Toys Can Fight!',
    about: 'เลือกหัวหน้า จัดทีมของเล่น แล้วปล่อยให้สู้กันเอง',
    url: 'https://my-toy-can-fight.larbkoystudio.workers.dev',
    cover: 'covers/my-toy-can-fight.webp',
    play: 'เมาส์หรือแตะจอ',
  },
  {
    id: 'stone-stacker',
    name: 'Stone Stacker',
    about: 'วางหินทีละก้อนให้สมดุล แล้วไต่จากเซนติเมตรไปถึงกิโลเมตร',
    url: 'https://stone-stacker.larbkoystudio.workers.dev',
    cover: 'covers/stone-stacker.webp',
    play: 'เมาส์หรือแตะจอ',
  },
  {
    id: 'tropic-hunter-shop',
    name: 'Isan Jungle Kitchen',
    about: 'เปิดครัวอีสานกลางป่า ตัดไม้ ล่าสัตว์ ทำลาบขาย แล้วขยายร้าน',
    url: 'https://tropic-hunter-shop.larbkoystudio.workers.dev',
    cover: 'covers/tropic-hunter-shop.webp',
    play: 'WASD หรือลากนิ้ว',
  },
  {
    id: 'dice-auto-battle',
    name: 'Dice Auto Battle',
    about: 'ฮีโร่ต่างโลกกับเต๋าแห่งโชคชะตา ออกหน้าไหนก็ใช้สกิลนั้น',
    url: 'https://dice-auto-battle.larbkoystudio.workers.dev',
    cover: 'covers/dice-auto-battle.webp',
    play: 'เมาส์หรือแตะจอ',
  },
  {
    id: 'scale-x-steel',
    name: 'Scale x Steel',
    about: 'เกม RPG เรื่องแรกของสตูดิโอ การเดินทางของนักล่าที่เริ่มจากศูนย์',
    url: 'https://larbkoy.itch.io/scale-x-steel',
    cover: 'covers/scale-x-steel.webp',
    play: 'เปิดที่ itch.io',
  },
  {
    id: 'analog-land',
    name: 'Analog Land',
    about: 'เกมออนไลน์หลังโลกล่มสลาย รวมทีมล้มหุ่นยนต์ เก็บอะไหล่ไปทำอาวุธ',
    url: 'https://analog-land-mmo.pages.dev/',
    cover: 'covers/analog-land.webp',
    play: 'เมาส์หรือแตะจอ เล่นแบบ Guest ได้เลย',
  },
];
