// รายชื่อเกมบนหน้าแรก — เพิ่มเกมใหม่ = ก๊อปบล็อก { ... }, ไปวางบนสุด แล้วแก้ข้อความ
//   name   ชื่อเกม            about  อธิบาย 1 ประโยค
//   url    ลิงก์เปิดเล่น        cover  ภาพปก 800x500 ในโฟลเดอร์ covers/
//   play   เล่นด้วยอะไร
const GAMES = [
  {
    name: 'แมวเก็บปลา หลบระเบิด',
    about: 'พาแมวเก็บปลาที่ตกลงมา โดนระเบิดครบ 3 ครั้งจบเกม เกมที่เราสร้างด้วยกันในคาบ Scratch',
    url: 'games/cat-fish/',
    cover: 'covers/cat-fish-slides.webp',
    play: 'ปุ่มลูกศร หรือปุ่มบนจอมือถือ',
  },
  {
    name: 'Tub-Pu: My Toys Can Fight!',
    about: 'เลือกหัวหน้า จัดทีมของเล่น แล้วปล่อยให้สู้กันเอง',
    url: 'https://my-toy-can-fight.larbkoystudio.workers.dev',
    cover: 'covers/my-toy-can-fight.webp',
    play: 'เมาส์หรือแตะจอ',
  },
  {
    name: 'Stone Stacker',
    about: 'วางหินทีละก้อนให้สมดุล แล้วไต่จากเซนติเมตรไปถึงกิโลเมตร',
    url: 'https://stone-stacker.larbkoystudio.workers.dev',
    cover: 'covers/stone-stacker.webp',
    play: 'เมาส์หรือแตะจอ',
  },
  {
    name: 'Isan Jungle Kitchen',
    about: 'เปิดครัวอีสานกลางป่า ตัดไม้ ล่าสัตว์ ทำลาบขาย แล้วขยายร้าน',
    url: 'https://tropic-hunter-shop.larbkoystudio.workers.dev',
    cover: 'covers/tropic-hunter-shop.webp',
    play: 'WASD หรือลากนิ้ว',
  },
  {
    name: 'Dice Auto Battle',
    about: 'ฮีโร่ต่างโลกกับเต๋าแห่งโชคชะตา ออกหน้าไหนก็ใช้สกิลนั้น',
    url: 'https://dice-auto-battle.larbkoystudio.workers.dev',
    cover: 'covers/dice-auto-battle.webp',
    play: 'เมาส์หรือแตะจอ',
  },
  {
    name: 'บันทึกผู้ถูกอัญเชิญ',
    about: 'The Summoned Ledger เกมสวมบทบาทแบบอ่าน ถูกเรียกไปต่างโลกโดยคนที่ตายก่อนจะบอกเหตุผล',
    url: 'https://text-rpg-isekai.larbkoystudio.workers.dev',
    cover: 'covers/text-rpg-isekai.webp',
    play: 'เมาส์หรือแตะจอ',
  },
  {
    name: 'Analog Land',
    about: 'เอาตัวรอดในดินแดนหลังโลกล่มสลาย เดินทีละตา ค้นซากตึก หาน้ำและอาหาร',
    url: 'https://analog-land.larbkoystudio.workers.dev',
    cover: 'covers/analog-land.webp',
    play: 'เมาส์หรือแตะจอ',
  },
  {
    name: 'Scale x Steel',
    about: 'เกม RPG เรื่องแรกของสตูดิโอ การเดินทางของนักล่าที่เริ่มจากศูนย์',
    url: 'https://larbkoy.itch.io/scale-x-steel',
    cover: 'covers/scale-x-steel.webp',
    play: 'เปิดที่ itch.io',
  },
];
