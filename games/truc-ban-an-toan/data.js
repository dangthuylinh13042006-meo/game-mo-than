// Nội dung 5 ca trực: phiếu, dấu hiệu, sự cố. Sửa chữ hoặc số liệu của game ở file này.
// Mỗi phiếu: p = camera nơi đo; ch, o2, tem, co = số trên phiếu; cam = khác biệt hiện trên camera;
// bad = mã lỗi (không có là phiếu đúng); hit = những chỗ được tính là chạm đúng.
const CAMS = { den: 'Nhà đèn', guong: 'Gương lò', cua: 'Cửa gió', cut: 'Lò cụt' };
const LIM = { ch1: .7, ch2: 1, o2: 20, co1: 10, co2: 17, tem: 7, d: 8 };

const WHY = {
  tem: ['Tem máy đo quá 7 ngày', 'Máy quá hạn thì số đo không tin được.', 'Điều 19'],
  o2: ['O₂ dưới 20%', 'Thiếu dưỡng khí, vào là ngạt.', 'Điều 4'],
  noi: ['Đo sai chỗ', 'Phiếu ghi Lò cụt, người lại đứng ở Cửa gió.', ''],
  lech: ['Hai số CH₄ lệch nhau', 'Phiếu ghi thấp, đầu đo báo cao. Tin số cao, đo lại.', 'Điều 5, 16'],
  gap: ['Ống gió gấp khúc', 'Gió không tới gương lò, khí tích lại.', 'Điều 20'],
  xa: ['Ống gió cách gương quá 8 m', 'Gió thổi không tới nơi.', 'Điều 20'],
  tang: ['CO đang tăng dần', 'Chưa tới 10 nhưng lần nào cũng cao hơn: than đang nóng.', 'Điều 14, 16'],
  suong: ['Sương mù, vì chống đọng giọt', 'Than đang tự nóng lên.', 'Điều 14'],
  co10: ['CO đã qua 10 ppm', 'Đã tới mức cảnh báo.', 'Điều 16'],
  guong: ['Gương lò đọng nước, đất rơi', 'Hai dấu hiệu bục nước cùng lúc.', 'Điều 70, 84'],
  vi: ['Vì chống cong, nước đục', 'Hai dấu hiệu bục nước cùng lúc.', 'Điều 70, 84'],
  toi: ['Đọng nước, vì chống cong', 'Góc tối giấu dấu hiệu thứ hai. Nghi ngờ thì gọi hỏi.', 'Điều 70, 84'],
  colech: ['Hai số CO lệch nhau', 'Phiếu ghi 4, đầu đo báo 11 ppm.', 'Điều 16'],
  cua: ['Hai cửa gió cùng mở', 'Gió đi tắt, trong lò hết gió.', 'Điều 22'],
  // lỗi khi xử lý sự cố
  cham: ['Rút người chậm', 'Đèn đỏ quét là phải rút ngay.', 'Điều 5, 16, 18'],
  quen: ['Bỏ quên camera', 'Camera nháy vàng thì phải chạm vào xem.', ''],
  cuacham: ['Để hai cửa gió mở quá lâu', 'Gọi điện, bảo đóng ngay một cửa.', 'Điều 22'],
  sot: ['Còn người trong lò', 'Vào 12 thì phải ra đủ 12.', 'Quy chuẩn 01:2011, Điều 9'],
  lac: ['Chọn đường thoát quá lâu', 'Đi theo biển mũi tên xanh, tránh lối nguy hiểm.', 'Điều 75']
};

const CREW = { kt: ['Tổ Khai thác', 'w1'], dl: ['Tổ Đào lò', 'w2'], cd: ['Tổ Cơ điện', 'w3'], vt: ['Tổ Vận tải', 'hero'], tg: ['Tổ Thông gió', 'minh'] };

const SHIFTS = [
  {
    name: 'Ngày đầu nhận việc', inc: 'doors', col: '#2f9e8f',
    brief: [['tem', 'Tem máy đo: không quá 7 ngày'], ['o2', 'O₂: từ 20% trở lên'], ['noi', 'Nơi đo: khớp với camera']],
    slips: [
      { to: 'kt', p: 'guong', ch: .3, o2: 20.6, tem: 3, say: 'Đo xong rồi nhé!', call: 'Đo hai lần, vẫn 0,3.' },
      { to: 'dl', p: 'guong', ch: .2, o2: 20.8, tem: 9, bad: 'tem', hit: ['tem'], say: 'Số đẹp lắm, duyệt đi!', call: 'Tem à? Chắc còn hạn…' },
      { to: 'cd', p: 'cut', ch: .2, o2: 19.2, tem: 2, bad: 'o2', hit: ['o2'], say: 'Nhanh lên, trễ rồi!', call: 'Hơi khó thở tí thôi mà.', mad: 1 },
      { to: 'vt', p: 'guong', ch: .2, o2: 20.8, tem: 7, say: 'Máy vẫn còn hạn nha.', call: 'Đúng 7 ngày, mai đi kiểm.' },
      { to: 'tg', p: 'cut', ch: .1, o2: 20.7, tem: 4, at: 'cua', bad: 'noi', hit: ['noi', 'cua', 'cut'], say: 'Đo ở Lò cụt xong rồi!', call: 'Ờ… tôi sắp tới nơi.' }
    ]
  },
  {
    name: 'Khí mêtan', inc: 'gas', col: '#d8902a',
    brief: [['lech', 'Số trên phiếu phải giống đầu đo'], ['gap', 'Ống gió thẳng, cách gương không quá 8 m'], ['ch1', 'CH₄ tới 1,0%: rút người ngay']],
    slips: [
      { to: 'cd', p: 'cut', ch: .3, o2: 20.6, tem: 2, say: 'Gió thổi mát rượi!', call: 'Ống gió treo thẳng băng.' },
      { to: 'dl', p: 'guong', ch: .3, o2: 20.6, tem: 3, cam: { guong: { ch: .9 } }, bad: 'lech', hit: ['ch', 'guong'], say: 'Khí ổn, nhận phiếu nhé!', call: 'Đầu đo chắc hỏng thôi.' },
      { to: 'kt', p: 'cut', ch: .3, o2: 20.5, tem: 5, cam: { cut: { kink: 1 } }, bad: 'gap', hit: ['cut'], say: 'Mọi thứ bình thường.', call: 'Ống bị xe quẹt xíu à.' },
      { to: 'vt', p: 'cut', ch: .3, o2: 20.7, tem: 4, cam: { cut: { d: 10 } }, bad: 'xa', hit: ['cut'], say: 'Xong việc sớm nè!', call: 'Để mai nối ống sau.' },
      { to: 'tg', p: 'guong', ch: .5, o2: 20.5, tem: 1, say: 'Hơi cao nhưng trong mức.', call: 'Phiếu với đầu đo như nhau.' }
    ]
  },
  {
    name: 'Than tự cháy', inc: 'co', col: '#d1553f', co: 1,
    brief: [['tang', 'CO tăng dần: giữ phiếu'], ['suong', 'Sương mù, vì chống đọng giọt'], ['co17', 'CO tới 17 ppm: rút người ngay']],
    slips: [
      { to: 'kt', p: 'guong', ch: .3, o2: 20.6, tem: 3, co: [4, 4, 4], say: 'Vẫn như hôm qua.', call: 'Ba lần đo đều 4.' },
      { to: 'cd', p: 'guong', ch: .2, o2: 20.5, tem: 2, co: [3, 6, 9], bad: 'tang', hit: ['co'], say: 'Chưa tới 10, yên tâm!', call: 'Lần nào cũng nhích lên.' },
      { to: 'dl', p: 'guong', ch: .3, o2: 20.4, tem: 6, co: [5, 5, 5], cam: { guong: { mist: 1 } }, bad: 'suong', hit: ['guong'], say: 'Trong này hơi nồm.', call: 'Vì chống ướt nhẹp luôn.' },
      { to: 'tg', p: 'cut', ch: .2, o2: 20.6, tem: 1, co: [9, 6, 4], say: 'Thổi gió xong đỡ rồi.', call: 'CO đang giảm dần.' },
      { to: 'vt', p: 'guong', ch: .3, o2: 20.3, tem: 4, co: [8, 10, 12], bad: 'co10', hit: ['co', 'guong'], say: 'Chỉ hơi có mùi thôi!', call: 'Mùi khét khét ấy.', mad: 1 }
    ]
  },
  {
    name: 'Bục nước', inc: 'water', col: '#3a82cf', co: 1,
    brief: [['guong', 'Gương lò đọng nước, đất rơi'], ['vi', 'Vì chống cong, nước đục'], ['jet', 'Nước phụt: rút theo biển xanh']],
    slips: [
      { to: 'dl', p: 'guong', ch: .2, o2: 20.7, tem: 2, co: [3, 3, 3], say: 'Gương khô ráo!', call: 'Khô cong luôn.' },
      { to: 'kt', p: 'guong', ch: .2, o2: 20.6, tem: 3, co: [4, 4, 4], cam: { guong: { sweat: 1, crumb: 1 } }, bad: 'guong', hit: ['guong'], say: 'Số khí đẹp nha.', call: 'Đất mềm, rơi lộp bộp.' },
      { to: 'vt', p: 'guong', ch: .3, o2: 20.5, tem: 5, co: [3, 3, 3], cam: { guong: { bend: 1, mud: 1 } }, bad: 'vi', hit: ['guong'], say: 'Có tí nước thôi.', call: 'Nước đục ngầu.' },
      { to: 'cd', p: 'guong', ch: .2, o2: 20.6, tem: 1, co: [4, 4, 4], cam: { guong: { sweat: 1, dark: 1 } }, reveal: { guong: { sweat: 1, bend: 1 } }, bad: 'toi', hit: ['guong'], say: 'Đèn góc phải hỏng rồi.', call: 'Để tôi soi đèn… ối, cong!' },
      { to: 'tg', p: 'guong', ch: .5, o2: 20.4, tem: 6, co: [5, 5, 5], say: 'Kiểm kỹ lắm rồi!', call: 'Gương khô, vì chống tròn.' }
    ]
  },
  {
    name: 'Đêm quạt dừng', inc: 'fan', col: '#7a5fd0', co: 1,
    brief: [['cua', 'Lỗi có thể ở bất kỳ camera nào'], ['fan0', 'Quạt dừng: rút người ngay'], ['dem', 'Vào 12 người, ra đủ 12']],
    slips: [
      { to: 'vt', p: 'cut', ch: .3, o2: 20.6, tem: 8, co: [4, 4, 4], bad: 'tem', hit: ['tem'], say: 'Lẹ đi, xe đang chờ!', call: 'Quá có một ngày mà.', mad: 1 },
      { to: 'tg', p: 'cut', ch: .2, o2: 20.8, tem: 2, co: [3, 3, 3], say: 'Bên này ổn cả.', call: 'Ổn, kiểm lại rồi.' },
      { to: 'cd', p: 'guong', ch: .3, o2: 20.6, tem: 4, co: [4, 4, 4], cam: { guong: { co: 11 } }, bad: 'colech', hit: ['co', 'guong'], say: 'CO có 4 thôi!', call: 'Ủa, đầu đo báo 11 hả?' },
      { to: 'dl', p: 'cut', ch: .6, o2: 20.2, tem: 7, co: [5, 5, 5], cam: { cut: { d: 8 } }, say: 'Sát mức nhưng vẫn đạt.', call: 'Ống gió cách đúng 8 m.' },
      { to: 'kt', p: 'guong', ch: .2, o2: 20.7, tem: 3, co: [4, 4, 4], cam: { cua: { open: 1 } }, bad: 'cua', hit: ['cua'], say: 'Gương lò đẹp nhé!', call: 'Sao gió yếu hẳn ta?' }
    ]
  }
];

// Quy định trong sổ: mở dần theo ca
const RULES = [
  [0, 'tem', 'Tem máy đo', 'không quá 7 ngày'], [0, 'o2', 'O₂', 'từ 20%'], [0, 'noi', 'Nơi đo', 'khớp camera'], [0, 'cua', 'Cửa gió', 'luôn đóng một cửa'],
  [1, 'ch1', 'CH₄', '0,7% báo động, 1,0% rút người'], [1, 'gap', 'Ống gió', 'thẳng, cách gương ≤ 8 m'],
  [2, 'co17', 'CO', '10 ppm báo động, 17 ppm rút người'], [2, 'suong', 'Sương, vì đọng giọt', 'than đang nóng'],
  [3, 'guong', 'Gương đọng nước', 'sắp bục nước'], [3, 'vi', 'Vì cong, nước đục', 'sắp bục nước'],
  [4, 'fan0', 'Quạt dừng', 'rút người ngay'], [4, 'dem', 'Đếm đèn mũ', 'vào bao nhiêu, ra bấy nhiêu']
];

const INC = {
  gas: { cam: 'cut', say: 'Khí ở Lò cụt đang lên!', red: '1,0% rồi! Điện đã tự cắt!', call: 'Đang sửa quạt, số vẫn lên!', unit: 'CH₄', from: .5, to: 1, warn: .7, dec: 1, suf: '%' },
  co: { cam: 'guong', say: 'Có khói ở Gương lò!', red: '17 ppm rồi! Khói dày lắm!', call: 'Khói mỗi lúc một dày!', unit: 'CO', from: 9, to: 17, warn: 10, dec: 0, suf: ' ppm' },
  water: { cam: 'guong', red: 'Nước phụt ra rồi!', call: 'Nước xiết lắm!' },
  fan: { cam: 'cut', red: 'Quạt đứng rồi! Hết gió!', call: 'Quạt dự phòng không chạy!' },
  doors: { cam: 'cua', say: 'Hai cửa gió cùng mở kìa!' }
};

// Thẻ việc: [tên, cách làm, tranh]
const TASK = {
  doors: ['Hai cửa gió cùng mở', 'Gió đi tắt, trong lò hết gió. Bấm Gọi điện rồi chọn một cửa để đóng.', 'cua'],
  gas: ['Khí CH₄ đang lên', 'Nhìn số ở Lò cụt. Tới 1,0% thì bấm Rút người.', 'ch1'],
  co: ['Có khói ở Gương lò', 'Nhìn số CO. Tới 17 ppm thì bấm Rút người.', 'co17'],
  water: ['Gương lò kêu răng rắc', 'Nước phụt ra thì bấm Rút người ngay.', 'jet'],
  fan: ['Quạt gió kêu lạ', 'Quạt dừng hẳn thì bấm Rút người ngay.', 'fan0'],
  evac: ['Đưa tổ thợ ra ngoài', 'Đặt tay vào tổ thợ, vuốt theo mũi tên xanh tới cửa ra.', 'dVuot'],
  count: ['Đếm người ra khỏi lò', 'Chạm vào từng người. Vào 12 thì phải ra đủ 12.', 'dDem'],
  find: ['Còn một người trong lò', 'Tìm camera có đèn mũ sáng rồi chạm vào.', 'dTim']
};

// Màn "Cách chơi": mỗi bước là [chỗ cần chiếu sáng, lời sư phụ Hải]
const LEARN = {
  name: 'Cách chơi', inc: '',
  slips: [
    { to: 'vt', p: 'guong', ch: .3, o2: 20.6, tem: 3, say: 'Tôi gửi phiếu đo khí nhé!', call: 'Đo kỹ rồi.' },
    { to: 'dl', p: 'guong', ch: .3, o2: 20.7, tem: 12, bad: 'tem', hit: ['tem'], say: 'Phiếu của tôi đây!', call: 'Quên đi kiểm máy rồi…' }
  ],
  start: [[['.cams'], 'Chào bạn mới! Bốn camera này cho thấy trong lò đang ra sao.']],
  steps: [
    [[['#slip'], 'Tổ thợ đo khí rồi gửi phiếu. Việc của bạn là soi xem phiếu có đúng không.'], [['#slip [data-f=tem]'], 'Tem máy đo không được quá 7 ngày. Đây là 3 ngày, đạt.'], [['#slip [data-f=o2]'], 'O₂ phải từ 20% trở lên. Đạt.'], [['#slip [data-f=noi]', '.cam[data-c=guong]'], 'Phiếu ghi Gương lò, camera cũng thấy người ở Gương lò. Khớp!']],
    [[['#slip'], 'Phiếu thứ hai có một chỗ sai. Bạn soi thử xem!']]
  ],
  acts: [[[['.nhan'], 'Đúng hết rồi, bấm Nhận phiếu.']], [[['.giu'], 'Tem 12 ngày là quá hạn. Có chỗ sai thì bấm Giữ lại.'], [['#slip [data-f=tem]'], 'Rồi chạm vào đúng chỗ sai.']]],
  alert: 'Camera nháy vàng là đang cần bạn. Gõ vào đó 3 cái!',
  end: [[['.goi'], 'Chưa chắc chắn thì gọi hỏi tổ thợ.'], [['.rut'], 'Nút này chỉ bấm khi có sự cố và đèn đỏ quét.'], [['#hearts'], 'Bỏ sót chỗ sai là mất một tim. Hết 3 tim thì trực lại.'], [['#b-book'], 'Quên quy định thì mở sổ này. Cứ từ từ, soi phiếu không tính giờ.']]
};
