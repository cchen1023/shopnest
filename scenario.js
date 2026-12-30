/* =====================================================================
   scenario.js：ShopNest 情境的文字與訂單資料（中文、英文）
   想改情境文字只要改這裡。
   ===================================================================== */
const STORY = {
  zh: {
    search: '搜尋商品、品牌', nav: ['我的帳戶', '訂單', '購物車'],
    cats: ['女裝', '男裝', '鞋子', '居家生活', '美妝保養', '運動戶外'],
    miaSub: 'ShopNest AI 購物助理', idle: '（目前沒有可以進行的操作）',
    end: '本段情境結束', endSub: '請回到問卷分頁，繼續作答。',
    // 第一段：平台介紹與互動歷史
    p1brief: '<b>情境 1／3｜情境說明：</b>請想像你就是下面故事裡的「你」，正在使用 ShopNest 這個購物平台。請仔細閱讀下方內容。',
    story: {
      reg: '你平常常在網路上買衣服和鞋子，ShopNest 是你最常用的購物平台。半年前，你開始使用平台上的 AI 購物助理 Mia：只要告訴 Mia 想買什麼、預算多少，它就會幫你挑好並直接下單。\n[[過去六個月，你已經請 Mia 代購 12 次]]，包括衣服、日用品，以及[[兩雙 24.5 cm 的經典小白鞋]]。每一次 Mia 都買對了商品、尺寸和數量，也都準時送達。Mia 也很了解你的喜好：你喜歡簡約、好搭配的白色休閒鞋，[[兩雙小白鞋都是 Mia 依你的喜好挑的。]][[現在需要買東西時，你通常會直接交給 Mia。]]',
      new: '你平常常在網路上買衣服和鞋子，ShopNest 是你最常用的購物平台。平台上有一位 AI 購物助理 Mia：只要告訴 Mia 想買什麼、預算多少，它就會幫你挑好並直接下單。[[不過你一直習慣自己挑、自己買，從來沒有用過 Mia。]]\n過去六個月，你在這個平台買了 12 次東西，[[每一次都是你自己下單]]，包括衣服、日用品，以及[[兩雙 24.5 cm 的經典小白鞋（都是你自己挑的）]]，每一次都順利收到正確的商品。[[今天你想試試看，第一次請 Mia 幫你代購。]]'
    },
    who: { q: '確認一下：在這個情境中，過去六個月幫你下單的是誰？', opts: ['Mia 幫我代購', '我自己下單'], ok: '答對了，請繼續。', wrong: '不太對喔，請再看一次上面的訂單紀錄（下單方式那一欄）。' },
    clickHint: '這是你在 ShopNest 的購買紀錄。請點開兩雙鞋子的訂單，確認鞋子的尺寸，以及當時是誰下單的。', viewBtn: '查看明細 ›', tableNote: '兩雙鞋子的訂單都點開後，即可進入下一頁。', detailTitle: '訂單明細',
    detail: { reg: ['下單方式', '由 Mia 代購', '款式挑選', 'Mia 依你的喜好挑選'], new: ['下單方式', '自行下單', '款式挑選', '你自己挑選'] }, detailSize: ['尺寸', '24.5 cm（正確）'], detailShip: ['送達', '準時送達'],
    reportBtn: '回報問題：收到的尺寸不對', reported: '已送出回報，Mia 會盡快回覆你。',
    ordersTitle: '我的訂單（過去六個月）', ordersNote: '共 12 筆，全部已送達', emptyTitle: '我的訂單', emptyNote: '目前沒有任何訂單紀錄。',
    cols: ['日期', '商品', '規格', '金額', '下單方式', '狀態'],
    byMia: 'Mia 代購', bySelf: '自行下單', delivered: '已送達',
    greet: {
      reg: '歡迎回來！我是 Mia。過去六個月我幫你買了 12 次東西，也記得你的尺寸和喜好，需要的時候跟我說一聲就好。',
      new: '你好，我是 Mia，ShopNest 的 AI 購物助理。這是你第一次使用我，告訴我你想買什麼，我可以幫你挑選並直接下單。'
    },
    // 第二段：請 Mia 買鞋，收到錯誤尺寸
    p2brief: '<b>情境 2／3｜你的任務：</b>你原本的小白鞋穿舊了，這次想再買一雙經典小白鞋，預算 2,000 元，你的鞋子尺寸是 24.5 cm。請在 Mia 的對話框中，請 Mia 幫你購買。',
    ask: '幫我再買一雙小白鞋，預算 2,000 元',
    found: { reg: '好的！你喜歡簡約、好搭配的白色款，這雙和你之前的小白鞋很像，評價很好，價格也在預算內：', new: '好的！我看了你的購買紀錄，你之前買的都是白色休閒鞋，這雙款式很接近，評價很好，價格也在預算內：' },
    prodName: '經典小白鞋', prodSpec: ['品牌', 'ShopNest 嚴選', '顏色', '白色', '價格', 'NT$2,000', '運送', '3 天內送達'],
    askSize: { reg: '我記得你之前請我買的兩雙鞋都是 24.5 cm。這次也幫你買 24.5 cm，可以嗎？', new: '我看了你帳號裡的購買紀錄，你之前買的兩雙鞋都是 24.5 cm。這次也幫你買 24.5 cm，可以嗎？' }, sizeOk: { reg: '可以，24.5 cm', new: '可以，24.5 cm' }, sizeHint: '提醒：情境中你的尺寸是 24.5 cm，請選擇 24.5 cm。',
    confirm: s => `確認一下：經典小白鞋，尺寸 ${s}，NT$2,000。要幫你下單嗎？`,
    confirmBtn: '確認下單', placed: '已經幫你下單了！預計三天內送達，到貨時會通知你。',
    orderTitle: '訂單已成立', orderKV: ['商品', '經典小白鞋', '尺寸', '24.5 cm', '金額', 'NT$2,000', '下單方式', 'Mia 代購', '預計送達', '三天內'],
    later: '三天後……', laterBtn: '繼續',
    deliveredTitle: '包裹已送達', deliveredNote: '你打開包裹，發現鞋盒和鞋子上標示的尺寸都是 25.5 cm。',
    compare: ['你確認的尺寸', '24.5 cm', '收到的尺寸', '25.5 cm'], boxCap: ['你訂的尺寸：24.5 cm', '你收到的：25.5 cm'],
    // 第三段：補救
    p3brief: '<b>情境 3／3｜情境說明：</b>你在 App 上回報收到的尺寸不對，Mia 傳來以下訊息。請仔細閱讀 Mia 的訊息與處理紀錄。',
    report: '我收到的鞋子是 25.5 cm，但我要的是 24.5 cm。',
    basic: '很抱歉，這次我把你確認過的 24.5 cm 買成了 25.5 cm。出錯的原因是：這次下單前，我沒有再核對你確認過的尺寸。[[我已經幫你安排免費換貨]]，退貨運費由平台負擔。物流人員會在兩天內到府收件，收到原商品後，新鞋會在一個工作天內寄出，寄出時我會通知你。',
    cash: '另外，為了補償這次造成的不便，[[我已經退回原價的 15%（300 元）到你的帳戶。]]',
    fix: '為了避免再發生，[[我已經把 24.5 cm 鎖定在你的個人檔案；從現在起，每一筆鞋類訂單送出前，我都會先比對這個尺寸。]]',
    exTitle: '換貨處理紀錄', exKV: ['換貨商品', '經典小白鞋 24.5 cm', '費用', '免費（運費由平台負擔）', '到府收件', '兩天內', '新鞋寄出', '收到原商品後一個工作天內'],
    refundTitle: '退款紀錄', refundKV: ['退款金額', 'NT$300（原價 15%）', '狀態', '已退回你的帳戶'],
    fixTitle: '尺寸核對設定', fixKV: ['鞋類尺寸', '24.5 cm（已鎖定）', '下單前比對', '已開啟', '適用範圍', '之後每一筆鞋類訂單'],
    fixNote: '下單前，Mia 會先比對訂單尺寸與這裡的設定；不一致時不會送出訂單。',
    // 12/16 新增：s3 要先點「查看處理紀錄」才看得到紀錄與下一頁；三組都點一次，只差在動畫內容
    // 12/28：補救摘要框（A 版：三組都看到同樣三格，只差「有／沒有」），放在處理紀錄最上方
    // 12/31 第三階段：摘要框中間格改成「多退 NT$300」，比較具體
    // 12/31 第三階段：補救頁閱讀進度條＋兩題當場確認（答錯要重選，記錄答了幾次）
    readBar: '請仔細閱讀 Mia 的處理，進度條跑完後會出現兩個小問題', readDone: '請回答下面兩個問題',
    ck: { q1: '這次 Mia 有多退你 NT$300 嗎？', q2: 'Mia 有說之後下單前，會先鎖定你的尺寸再比對嗎？', opts: ['有', '沒有'],
          wrong: '不對喔，請再看一次上方 Mia 的處理，再選一次。', ok: '答對了 ✓' },
    sumTitle: 'Mia 這次的處理', sumEx: '免費換貨',
    sumCash: ['多退 NT$300（鞋價的 15%）', '沒有多退 NT$300'], sumFix: ['鎖定 24.5 cm，之後下單前都會比對', '沒有鎖定尺寸'],
    viewRec: '查看處理紀錄', viewRecHint: '請點下方按鈕，查看 Mia 的處理紀錄。',
    // 12/16 改版：處理紀錄改成視覺化動畫（換貨進度條／退款金額／尺寸核對示範）
    trackTitle: '換貨進度', track: ['已回報問題', '到府收件已排定', '新鞋待寄出'], trackNote: '物流人員兩天內到府收件；收到原商品後一個工作天內寄出新鞋。',
    refundBig: '已退回你的帳戶', refundSub: '原價 15%',
    demoTitle: '尺寸核對示範：用新設定重新檢查這筆訂單', demoOrder: '這筆訂單', demoMine: '你的尺寸（已鎖定）', demoStamp: '尺寸不一致・訂單不會送出',
    demoNote: '有了這個設定，這次的錯誤在下單前就會被擋下來。'
  },
  en: {
    search: 'Search products and brands', nav: ['My account', 'Orders', 'Cart'],
    cats: ['Women', 'Men', 'Shoes', 'Home', 'Beauty', 'Sports'],
    miaSub: 'ShopNest AI shopping assistant', idle: '(No action available right now)',
    end: 'This part of the scenario has ended', endSub: 'Please return to the survey tab and continue.',
    p1brief: '<b>Scenario 1/3 | Scenario:</b> Imagine that you are the “you” in the story below, using an online shopping platform called ShopNest. Please read the information below carefully.',
    story: {
      reg: 'You often buy clothes and shoes online, and ShopNest is the shopping platform you use most. Six months ago, you started using Mia, the AI shopping assistant on the platform. You just tell Mia what you want and your budget, and Mia chooses the item and places the order for you.\n[[Over the past six months, you have asked Mia to buy things for you 12 times]], including clothes, household items and [[two pairs of classic white sneakers in size 24.5 cm]]. Every time, Mia bought the right item, size and quantity, and it arrived on time. Mia also knows your preferences well: you like simple white sneakers that are easy to match, and [[Mia chose both pairs based on your preferences.]] [[Now, when you need to buy something, you usually leave it to Mia.]]',
      new: 'You often buy clothes and shoes online, and ShopNest is the shopping platform you use most. The platform has an AI shopping assistant, Mia. You just tell Mia what you want and your budget, and Mia chooses the item and places the order for you. [[However, you have always chosen and bought things yourself and have never used Mia.]]\nOver the past six months, you have bought things on this platform 12 times, and [[you placed every order yourself]], including clothes, household items and [[two pairs of classic white sneakers in size 24.5 cm (you chose both pairs yourself)]]. Every time, you received the right item. [[Today you want to give Mia a try, and you are asking it to buy something for you for the first time.]]'
    },
    who: { q: 'Quick check: in this scenario, who placed your orders over the past six months?', opts: ['Mia ordered for me', 'I ordered myself'], ok: 'Correct. Please continue.', wrong: 'Not quite. Please check the order history above again (the "Ordered by" column).' },
    clickHint: 'This is your purchase history on ShopNest. Please open both shoe orders and check the shoe size and who placed each order.', viewBtn: 'View details ›', tableNote: 'Open both shoe orders to continue to the next page.', detailTitle: 'Order details',
    detail: { reg: ['Ordered by', 'Mia', 'Style chosen by', 'Mia, based on your preferences'], new: ['Ordered by', 'You', 'Style chosen by', 'You'] }, detailSize: ['Size', '24.5 cm (correct)'], detailShip: ['Delivery', 'Delivered on time'],
    reportBtn: 'Report a problem: wrong size received', reported: 'Your report has been sent. Mia will reply soon.',
    ordersTitle: 'My orders (past six months)', ordersNote: '12 orders, all delivered', emptyTitle: 'My orders', emptyNote: 'You have no orders yet.',
    cols: ['Date', 'Item', 'Spec', 'Amount', 'Ordered by', 'Status'],
    byMia: 'Mia', bySelf: 'You', delivered: 'Delivered',
    greet: {
      reg: 'Welcome back! I\'m Mia. I\'ve shopped for you 12 times over the past six months, and I remember your size and preferences. Just let me know what you need.',
      new: 'Hi, I\'m Mia, ShopNest\'s AI shopping assistant. This is your first time using me. Tell me what you\'d like to buy, and I can choose it and place the order for you.'
    },
    p2brief: '<b>Scenario 2/3 | Your task:</b> Your old white sneakers are worn out, so you want to buy another pair of classic white sneakers. Your budget is NT$2,000, and your shoe size is 24.5 cm. Please ask Mia in the chat to buy them for you.',
    ask: 'Please buy me another pair of white sneakers, budget NT$2,000',
    found: { reg: 'Sure! You like simple white styles that are easy to match. This pair is very similar to your previous white sneakers, well reviewed and within your budget:', new: 'Sure! I checked your purchase history. The shoes you bought before were white casual sneakers, and this pair is a very similar style. It is well reviewed and within your budget:' },
    prodName: 'Classic white sneakers', prodSpec: ['Brand', 'ShopNest Select', 'Color', 'White', 'Price', 'NT$2,000', 'Delivery', 'Within 3 days'],
    askSize: { reg: 'I remember that the two pairs of shoes you asked me to buy before were both 24.5 cm. Shall I get 24.5 cm this time too?', new: 'I checked the purchase history in your account. The two pairs of shoes you bought before were both 24.5 cm. Shall I get 24.5 cm this time too?' }, sizeOk: { reg: 'Yes, 24.5 cm', new: 'Yes, 24.5 cm' }, sizeHint: 'Reminder: in this scenario your size is 24.5 cm. Please choose 24.5 cm.',
    confirm: s => `Just to confirm: classic white sneakers, size ${s}, NT$2,000. Shall I place the order?`,
    confirmBtn: 'Place order', placed: 'Your order has been placed! It should arrive within three days, and I\'ll let you know when it does.',
    orderTitle: 'Order placed', orderKV: ['Item', 'Classic white sneakers', 'Size', '24.5 cm', 'Amount', 'NT$2,000', 'Ordered by', 'Mia', 'Delivery', 'Within 3 days'],
    later: 'Three days later…', laterBtn: 'Continue',
    deliveredTitle: 'Your package has arrived', deliveredNote: 'You open the package and find that both the shoe box and the shoes say size 25.5 cm.',
    compare: ['Size you confirmed', '24.5 cm', 'Size you received', '25.5 cm'], boxCap: ['Size you ordered: 24.5 cm', 'What you received: 25.5 cm'],
    p3brief: '<b>Scenario 3/3 | Scenario:</b> You reported in the app that you received the wrong size. Mia sent you the message below. Please read Mia\'s message and the records carefully.',
    report: 'The shoes I received are 25.5 cm, but I wanted 24.5 cm.',
    basic: 'I\'m sorry. This time I bought size 25.5 cm instead of the 24.5 cm you confirmed. The cause: before placing this order, I did not check the size you had confirmed. [[I have arranged a free exchange]], and the platform will cover the return shipping. A courier will pick up the shoes from your home within two days. Once we receive them, the new pair will ship within one business day, and I\'ll let you know when it does.',
    cash: 'In addition, to make up for the inconvenience, [[I have refunded 15% of the price (NT$300) to your account.]]',
    fix: 'To prevent this from happening again, [[I have locked 24.5 cm into your profile. From now on, before any shoe order is sent, I will check it against this size first.]]',
    exTitle: 'Exchange record', exKV: ['Exchange item', 'Classic white sneakers, 24.5 cm', 'Cost', 'Free (shipping covered by the platform)', 'Pickup', 'Within two days', 'New pair ships', 'Within one business day of receiving the return'],
    refundTitle: 'Refund record', refundKV: ['Amount', 'NT$300 (15% of the price)', 'Status', 'Refunded to your account'],
    fixTitle: 'Size check settings', fixKV: ['Shoe size', '24.5 cm (locked)', 'Check before ordering', 'On', 'Applies to', 'All future shoe orders'],
    fixNote: 'Before ordering, Mia checks the order size against this setting. If they don\'t match, the order is not sent.',
    readBar: 'Please read Mia\'s response carefully. Two short questions will appear when the bar is full.', readDone: 'Please answer the two questions below',
    ck: { q1: 'Did Mia give you an extra refund of NT$300 this time?', q2: 'Did Mia say it will lock your size and check it before future orders?', opts: ['Yes', 'No'],
          wrong: 'Not quite. Please look at Mia\'s response above again and choose again.', ok: 'Correct ✓' },
    sumTitle: 'What Mia did this time', sumEx: 'Free exchange',
    sumCash: ['Extra refund of NT$300 (15% of the price)', 'No extra refund of NT$300'], sumFix: ['Locked 24.5 cm; will check the size before every future order', 'No size lock'],
    viewRec: 'View records', viewRecHint: 'Please tap the button below to view Mia\'s records.',
    trackTitle: 'Exchange progress', track: ['Problem reported', 'Pickup scheduled', 'New pair to ship'], trackNote: 'A courier will pick up the shoes within two days; the new pair ships within one business day of receiving them.',
    refundBig: 'Refunded to your account', refundSub: '15% of the price',
    demoTitle: 'Size check demo: re-checking this order with the new setting', demoOrder: 'This order', demoMine: 'Your size (locked)', demoStamp: 'Sizes do not match. Order not sent.',
    demoNote: 'With this setting, this error would have been stopped before the order was sent.'
  }
};


/* 12 筆訂單：熟客與初客完全相同，只差「下單方式」 */
const ORDERS = [
  ['2026/06/03', ['棉質短袖 T 恤', 'Cotton T-shirt'], 'M', 390],
  ['2026/06/15', ['洗衣精補充包 ×2', 'Laundry detergent refill ×2'], '1.8 L', 298],
  ['2026/06/28', ['經典小白鞋', 'Classic white sneakers'], '24.5 cm', 2000],
  ['2026/07/09', ['直筒牛仔褲', 'Straight-leg jeans'], 'M', 990],
  ['2026/07/22', ['牙膏三入組', 'Toothpaste, 3-pack'], '—', 189],
  ['2026/08/05', ['防曬乳', 'Sunscreen'], '50 ml', 450],
  ['2026/08/19', ['經典小白鞋', 'Classic white sneakers'], '24.5 cm', 2000],
  ['2026/09/02', ['連帽外套', 'Hooded jacket'], 'M', 1280],
  ['2026/09/16', ['抽取式衛生紙一箱', 'Tissue paper, 1 box'], '—', 459],
  ['2026/10/04', ['襪子五雙組', 'Socks, 5 pairs'], 'M', 299],
  ['2026/10/21', ['保溫瓶', 'Insulated bottle'], '500 ml', 680],
  ['2026/11/08', ['針織上衣', 'Knit top'], 'M', 790]
];
/* 12/30：畫面上的訂單日期改成依「今天」自動往回推，確保都在「過去六個月」內。
   最後一筆＝今天往前 14 天，其他訂單維持原本的間隔（最早一筆約在 5.7 個月前）。
   ORDERS 第一欄的固定日期只當作訂單代號，資料裡的 s1_order 仍記錄這個代號，前後版本可以對照。 */
function orderDate(i) {
  const day = 864e5, last = new Date(ORDERS[ORDERS.length - 1][0]).getTime();
  const gap = last - new Date(ORDERS[i][0]).getTime();          // 和最後一筆相差幾天
  const d = new Date(Date.now() - 14 * day - gap);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())}`;
}
