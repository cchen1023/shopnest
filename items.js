/* =====================================================================
   items.js：問卷題目與情境文字設定檔
   ---------------------------------------------------------------------
   想改題目、改翻譯，只要改這個檔案，不用動 app.js。
   每一題的欄位：
     code  題目代碼（會變成 Google 試算表的欄位名稱，請不要重複）
     type  題型：
           likert  七點同意度（1 = 非常不同意，7 = 非常同意）
           likely  七點可能性（1 = 非常不可能，7 = 非常可能）
           sd      七點語意差異（左右兩端各有文字，見 left / right）
           slider  0～100 滑桿
           choice  單選（選項見 opts）
           yesno   是／否
     zh / en  中文、英文題目
     r     true 代表反向題（只是標記，分析時再反轉，網站不會自動反轉）
     check 注意力檢核題的正確答案
   ===================================================================== */

// 七點量表的兩端文字
const SCALE = {
  likert: { zh: ['非常不同意', '非常同意'], en: ['Strongly disagree', 'Strongly agree'] },
  likely: { zh: ['非常不可能', '非常可能'], en: ['Very unlikely', 'Very likely'] }
};

// 情感信任（T0、T1、T2 同樣三題，代碼後面會自動加上 _T0、_T1、_T2）
const ET = [
  { code: 'ET1', type: 'likert', zh: '依賴 Mia 幫我決定買什麼，我覺得安心。', en: 'I feel secure about relying on Mia for my purchase decisions.' },
  { code: 'ET2', type: 'likert', zh: '依賴 Mia 幫我決定買什麼，我覺得自在。', en: 'I feel comfortable about relying on Mia for my purchase decisions.' },
  { code: 'ET3', type: 'likert', zh: '依賴 Mia 幫我決定買什麼，我覺得心裡踏實。', en: 'I feel content about relying on Mia for my purchase decisions.' }
];
// 12/23：情感信任三次測量各加共同題幹，強調「現在」的感受，避免照前一次的答案填
const ET_STEM = {
  T0: { zh: '看完購物紀錄後，[[現在的你]]，同不同意以下說法？[[如果你還沒有用過 Mia，也請依照你目前對 Mia 的了解作答。]]', en: 'After reading your shopping history, how much do you agree with the following statements [[right now]]? [[If you have not used Mia before, please answer based on what you know about Mia now.]]' },   // 12/25：和 SH 題幹一樣提醒初客可以作答
  T1: { zh: '收到錯誤尺寸之後，[[現在的你]]，同不同意以下說法？', en: 'After receiving the wrong size, how much do you agree with the following statements [[right now]]?' },
  T2: { zh: '剛剛你看到了 [[Mia 的處理方式]]。請依照你[[現在的感受]]回答，不用參考前面的答案。你同不同意以下說法？', en: 'You just read [[how Mia handled the problem]]. Please answer based on [[how you feel right now]]; there is no need to match your earlier answers. How much do you agree with the following statements?' }   // 12/25：和 T2 頁首說明合併成一個藍框
};
const et = t => ET.map((q, i) => ({ ...q, code: q.code + '_' + t, ...(i === 0 ? { group: ET_STEM[t] } : {}) }));

/* ------------------------- 問卷頁面 ------------------------- */
const PAGES = {

  // 情境前：自行網購的自信、科技創新性、AI 使用經驗
  pre: {
    title: { zh: '關於你自己', en: 'About you' },
    items: [
      // 控制變數：受試者是否清楚自己的鞋子尺寸（排除「可能是自己記錯尺寸」的歸因）
      // 12/23：情境前的一般題加題幹，說明和接下來的情境無關
      { code: 'SC1', type: 'likert', group: { zh: '以下題目問的是你平常的想法，和接下來的情境無關。', en: 'The following questions are about your usual views and are not related to the scenario that follows.' }, zh: '我知道自己鞋子的尺寸。', en: 'I know my shoe size.' },   // 12/24 專家意見：用字簡化
      // 科技創新性：Agarwal & Prasad (1998, p. 210)，七點量表，α = .84；PI3 為反向題（12/13 已對照原文）
      { code: 'PI1', type: 'likert', zh: '如果聽說有新的資訊科技，我會想辦法試試看。', en: 'If I heard about a new information technology, I would look for ways to experiment with it.' },
      { code: 'PI2', type: 'likert', zh: '在朋友之間，我通常是最早嘗試新資訊科技的人。', en: 'Among my peers, I am usually the first to try out new information technologies.' },
      { code: 'PI3', type: 'likert', r: true, zh: '一般來說，我對嘗試新的資訊科技會猶豫。', en: 'In general, I am hesitant to try out new information technologies.' },
      { code: 'PI4', type: 'likert', zh: '我喜歡嘗試新的資訊科技。', en: 'I like to experiment with new information technologies.' },
      // 12/16 新增（老師建議）：對 AI 購物助理的一般角色認知，夥伴／僕人各兩題；改寫自 Huang et al. (2025, p. 5)，原出處 Kim & Kramer (2015)
      { code: 'RP1', type: 'likert', zh: '一般而言，我覺得 AI 購物助理會和我一起合作、一起完成任務。', en: 'In general, I feel that an AI shopping assistant cooperates with me to complete tasks together.' },   // 12/24 專家意見：「創造價值」太學術；和 RS1「替我完成任務」對稱，突顯夥伴（一起完成）與僕人（替我完成）的差別
      { code: 'RP2', type: 'likert', zh: '一般而言，AI 購物助理對我來說就像夥伴。', en: 'In general, an AI shopping assistant is like a partner to me.' },
      { code: 'RS1', type: 'likert', zh: '一般而言，我覺得 AI 購物助理會為我服務、替我完成任務。', en: 'In general, I feel that an AI shopping assistant serves me and completes tasks for me.' },   // 12/24：配合 RP1 改為「任務」，兩題對稱
      { code: 'RS2', type: 'likert', zh: '一般而言，AI 購物助理對我來說就像僕人。', en: 'In general, an AI shopping assistant is like a servant to me.' },
      { code: 'AIX', type: 'choice', zh: '你使用 AI 助理（例如 ChatGPT、Siri、購物網站的 AI 客服）的頻率是？', en: 'How often do you use AI assistants (e.g., ChatGPT, Siri, AI customer service on shopping sites)?',
        opts: { zh: ['從來沒用過', '每月不到一次', '每月幾次', '每週幾次', '幾乎每天'], en: ['Never', 'Less than once a month', 'A few times a month', 'A few times a week', 'Almost every day'] } },
      // 12/25：原為是非題「挑選或購買」，意思不夠清楚；改為三個程度，對應授權程度（1 = 沒有、2 = 只推薦或比較、3 = 直接下單）
      { code: 'AISHOP', type: 'choice', zh: '你曾經讓 AI 幫你處理購物嗎？請選最接近的一項。', en: 'Have you ever let an AI help you with shopping? Please choose the closest option.',
        // 12/31 第三階段：加一個選項「AI 決定商品、我確認後下單」，對應 CH1B；改為四個程度（1 = 沒有、2 = 只推薦或比較、3 = AI 決定我確認、4 = 直接下單）
        // ※ 編碼和前測不同：前測的 3 = 直接下單，正式施測的 3 = AI 決定我確認、4 = 直接下單
        opts: { zh: ['沒有', '有，但只讓 AI 推薦或比較商品，最後由我自己決定並下單', '有，讓 AI 決定要買哪一個商品，我確認後再下單', '有，曾經讓 AI 直接幫我下單購買'], en: ['No', 'Yes, but only to recommend or compare products; I decided and ordered myself', 'Yes, I let an AI decide which product to buy, and I confirmed before ordering', 'Yes, I have let an AI place an order for me directly'] } }
    ]
  },

  // T0：失誤前
  t0: {
    title: { zh: '請依照剛才的情境回答', en: 'Please answer based on the scenario you just read' },
    items: [
      // 12/31 許老師：以下檢核題從結尾檢核頁移到這裡
      // 12/31 第三階段新增：互動次數改成選擇題（1 = 有，很多次 → 熟客答對；2 = 沒有，第一次 → 初客答對）
      { code: 'MC2', type: 'choice', jump: 's1',
        zh: '在剛才的情境中，Mia 之前有幫你代購過東西嗎？（忘記的話，可以點下方按鈕回去看）',   // 12/31：移到情境 1 之後，還沒買小白鞋，拿掉「今天買小白鞋之前」
        en: 'In the scenario you just read, had Mia ever bought anything for you before? (If you do not remember, click the button below to look again.)',
        opts: { zh: ['有，Mia 已經幫我代購過很多次', '沒有，今天是我第一次請 Mia 代購'],
                en: ['Yes, Mia had already bought things for me many times', 'No, today was the first time I asked Mia to buy something for me'] } },
      { code: 'PF1', type: 'likert', zh: '在情境中，我很熟悉在 ShopNest 上挑選商品和下單的流程。', en: 'In the scenario, I was familiar with choosing products and placing orders on ShopNest.' },
      // 互動歷史檢核（12/20 改版）：熟客、初客都能回答；改寫自 Komiak & Benbasat (2006, p. 950)
      // 12/23：加共同題幹（不寫「熟悉程度」，避免提示受試者這題在檢查什麼）
      // 12/25 孟涵老師意見：初客不知道沒用過也能作答，題幹補充說明（紅字）
      { code: 'SH1', type: 'likert', group: { zh: '根據剛才情境中你和 Mia 的互動經驗（過去六個月的購物紀錄），你同不同意以下說法？[[如果你還沒有用過 Mia，也請依照你目前對 Mia 的了解作答。]]', en: 'Based on your experience with Mia in the scenario (your shopping history over the past six months), how much do you agree with the following statements? [[If you have not used Mia before, please answer based on what you know about Mia now.]]' }, zh: 'Mia 知道我想要什麼。', en: 'Mia knows what I want.' },
      { code: 'SH2', type: 'likert', zh: 'Mia 了解我的需求。', en: 'Mia understands my needs.' },
      { code: 'SH3', type: 'likert', zh: '我很熟悉 Mia 幫我代購的方式。', en: 'I am familiar with how Mia makes purchases for me.' },
      // 購買表現期待：Hien et al. (2024, p. 8)（12/15 刪除滑桿題 PE4）
      // 12/23：加共同題幹，讓受試者知道問的是接下來這次購物
      { code: 'PE1', type: 'likert', group: { zh: '關於接下來這次的購物（請 Mia 幫你買鞋）：', en: 'About the purchase you are about to make (asking Mia to buy shoes for you):' }, zh: '我預期 Mia 這次代購不會出問題。', en: 'I expect that Mia will make this purchase without any problems.' },
      { code: 'PE2', type: 'likert', zh: '我預期 Mia 這次代購能完全符合我的需求。', en: 'I expect that this purchase by Mia will fully meet my needs.' },
      { code: 'PE3', type: 'likert', zh: '我預期 Mia 這次代購的品質會很好。', en: "I expect that the quality of Mia's purchasing service will be good this time." },
      ...et('T0')
    ]
  },

  // 填充題：與研究無關，降低照前一次作答的傾向
  filler: {
    title: { zh: '休息一下，回答幾個簡單的問題', en: 'A short break: a few quick questions' },
    items: [
      { code: 'F1', type: 'choice', zh: '你最喜歡哪個季節？', en: 'Which season do you like most?', opts: { zh: ['春天', '夏天', '秋天', '冬天'], en: ['Spring', 'Summer', 'Autumn', 'Winter'] } },
      { code: 'F2', type: 'choice', zh: '你平常一週大約運動幾天？', en: 'On how many days a week do you usually exercise?', opts: { zh: ['0 天', '1～2 天', '3～4 天', '5 天以上'], en: ['0 days', '1–2 days', '3–4 days', '5 or more days'] } },
      { code: 'F3', type: 'choice', zh: '你比較喜歡喝咖啡還是茶？', en: 'Do you prefer coffee or tea?', opts: { zh: ['咖啡', '茶', '都喜歡', '都不喜歡'], en: ['Coffee', 'Tea', 'Both', 'Neither'] } }
    ]
  },

  // T1：失誤後、補救前
  t1: {
    title: { zh: '收到錯誤尺寸之後，你的感受和想法是？', en: 'After receiving the wrong size, how do you feel and what do you think?' },
    // 12/24 專家意見：階段轉換說明，提醒依「現在」的感受作答
    intro: { zh: '剛剛 [[Mia 買錯了尺寸]]。請依照你[[現在的感受]]回答，不用參考前面的答案。', en: 'Mia just [[bought the wrong size]]. Please answer based on [[how you feel right now]]. There is no need to match your earlier answers.' },
    items: [
      // 意外程度：三題改寫自 Ma et al. (2017, p. 9)，原量表 α = .950、AVE = .870（12/15 更換：原 Hien 題目測的是期望落差，SU4 與 SU3 重複已刪除）
      { code: 'SU1', type: 'likert', zh: 'Mia 買錯尺寸，讓我感到驚訝。', en: 'I felt surprised that Mia bought the wrong size.' },
      { code: 'SU2', type: 'likert', zh: 'Mia 買錯尺寸，讓我感到錯愕。', en: 'I felt astonished that Mia bought the wrong size.' },
      { code: 'SU3', type: 'likert', zh: 'Mia 會買錯尺寸，完全出乎我的意料。', en: 'It was completely unexpected to me that Mia bought the wrong size.' },
      // 挫折感：Brendel et al. (2023)；FR4 Lee (2023)
      { code: 'FR1', type: 'likert', zh: '這次 Mia 的代購讓我覺得很挫折。', en: "Mia's purchase this time frustrated me." },
      { code: 'FR2', type: 'likert', zh: 'Mia 買錯之後，我覺得非常挫折。', en: "I am very frustrated after Mia's mistake." },
      { code: 'FR3', type: 'likert', zh: '整體來說，經歷這次代購之後，我感到很挫折。', en: 'Overall, I feel frustrated after dealing with Mia.' },   // 12/24 專家意見：對應中文「整體來說」
      { code: 'FR4', type: 'likert', zh: 'Mia 買錯尺寸這件事讓我覺得很煩躁。', en: 'I feel annoyed that Mia bought the wrong size.' },
      // 12/24 專家意見：注意力檢核移到挫折感四題之後，避免打斷情緒題
      { code: 'ATT1', type: 'likert', check: 6, zh: '為了確認你有仔細閱讀，這一題請選「6」。', en: 'To show that you are reading carefully, please select "6" for this item.' },
      // 穩定性歸因：ST1–ST4 Iglesias et al. (2015)；ST5–ST6 Belanche et al. (2020)
      // 12/23：穩定性歸因加題幹，從感受題轉到「原因」
      { code: 'ST1', type: 'likert', group: { zh: '想一想 Mia 這次買錯尺寸的原因，你同不同意以下說法？', en: 'Think about why Mia bought the wrong size this time. How much do you agree with the following statements?' }, zh: 'Mia 買錯尺寸的原因，很可能在不久的將來再次出現。', en: 'It is very likely that the cause of Mia buying the wrong size will come up again in the near future.' },
      { code: 'ST2', type: 'likert', zh: '買錯尺寸這個問題的原因很可能是持久的（無法消除）。', en: 'It is very likely that the cause of the wrong-size problem is permanent (it cannot be eliminated).' },
      { code: 'ST3', type: 'likert', zh: '買錯尺寸這個問題的原因很可能只是暫時解決（之後還會再發生）。', en: 'It is very likely that the cause of the wrong-size problem has only been solved temporarily (it will happen again).' },
      // 12/25：ST4 改回接近 Iglesias et al. (2015, p. 723) 原文（the cause … will occur frequently），T2 的 ST4_T2 同步
      { code: 'ST4', type: 'likert', zh: 'Mia 買錯尺寸的原因，很可能會經常出現。', en: 'It is very likely that the cause of Mia buying the wrong size will occur frequently.' },
      { code: 'ST5', type: 'likert', zh: '類似買錯尺寸的情況，以後很可能會再發生在 Mia 身上。', en: 'It is likely that a situation like buying the wrong size could occur again with Mia.' },
      { code: 'ST6', type: 'likert', zh: '以後用 Mia 代購，很可能還會遇到買錯尺寸這種錯誤。', en: 'In the future, I am likely to experience this kind of mistake (buying the wrong size) from Mia again.' },
      ...et('T1'),
      // 12/31 許老師：以下檢核題從結尾檢核頁移到這裡
      { code: 'RESP1', type: 'likert', group: { zh: '最後，想一想這次買錯尺寸這件事：', en: 'Finally, think about the wrong-size mistake this time:' },   // 12/31：移到 T1 最後，加題幹，避免接在情感信任題幹下面
        zh: '這次買錯尺寸，主要是 Mia 的責任。', en: "Buying the wrong size this time was mainly Mia's responsibility." },
      // 失誤嚴重度：Hess et al. (2003, p. 143)，語意差異量表；SEV2 為反向題
      { code: 'SEV1', type: 'sd', group: { zh: '你覺得 Mia 這次買錯尺寸是什麼樣的問題？以下三組形容，請各選一個數字。', en: "How would you describe Mia's mistake? Please answer each of the three pairs below." }, zh: '輕微的問題 ↔ 嚴重的問題', en: 'Mild problem ↔ Severe problem', left: { zh: '輕微的問題', en: 'Mild problem' }, right: { zh: '嚴重的問題', en: 'Severe problem' } },
      // 12/25 孟涵老師意見：「重大」和「重要」受試者分不清；依 Hess et al. (2003, p. 143) 原文 Major/Significant 都是嚴重程度，中文改為「大」「不容忽視」
      { code: 'SEV2', type: 'sd', r: true, zh: '大問題 ↔ 小問題', en: 'Major problem ↔ Minor problem', left: { zh: '大問題', en: 'Major problem' }, right: { zh: '小問題', en: 'Minor problem' } },
      { code: 'SEV3', type: 'sd', zh: '微不足道的問題 ↔ 不容忽視的問題', en: 'Insignificant problem ↔ Significant problem', left: { zh: '微不足道的問題', en: 'Insignificant problem' }, right: { zh: '不容忽視的問題', en: 'Significant problem' } }
    ]
  },

  // T2：補救後
  t2: {
    title: { zh: '看完 Mia 的處理之後，你的感受和想法是？', en: "After reading Mia's response, how do you feel and what do you think?" },
    // 12/25：T2 頁首說明已併入情感信任題幹（ET_STEM.T2），這裡不再另外顯示
    items: [
      // 12/31 許老師：以下檢核題從結尾檢核頁移到這裡
      // 12/28：選項三原本寫「尺寸核對」，和基本訊息的「沒有再核對尺寸」同字，基本組易誤選；改用具體修正訊息的「鎖定、比對」
      // 12/23 新增：補救辨識改為單選題，取代 RC1、RC2（1 = 基本、2 = 現金、3 = 具體修正）
      { code: 'RCM', type: 'choice', zh: 'Mia 這次是怎麼處理尺寸錯誤的？（忘記的話，可以點下方按鈕回去看）', en: 'How did Mia handle the wrong size this time? (If you do not remember, click the button below to look again.)', jump: 's3',
        opts: { zh: ['道歉，並免費換貨（沒有其他處理）', '道歉，免費換貨，並退還 15% 的鞋款（NT$300）', '道歉，免費換貨，並鎖定你的尺寸，之後下單前都會比對'],
                en: ['Apologized and gave a free exchange (nothing else)', 'Apologized, gave a free exchange, and refunded 15% of the price (NT$300)', 'Apologized, gave a free exchange, and locked your size so it will be checked before every future order'] } },
      ...et('T2'),
      // 分配公平：Holloway et al. (2009)
      { code: 'DJ1', type: 'likert', zh: '我認為 Mia 對這個問題找到了合適的解決方式。', en: 'I believe that Mia provided an appropriate solution to the problem.' },   // 12/24 專家意見：對應中文「合適的」
      { code: 'DJ2', type: 'likert', zh: '就這次的情況來說，Mia 的處理足以彌補我的麻煩。', en: 'Given the circumstances, I felt that Mia\'s response made up for my troubles.' },
      { code: 'DJ3', type: 'likert', zh: '處理這個問題時，我得到了應有的對待。', en: 'In responding to the problem, Mia gave me what I deserved.' },
      // 12/23 新增：補救後再測穩定性歸因（同 T1 的 ST4～ST6），檢驗具體修正是否讓人覺得不會再錯
      // 12/25：T2 補 ST1～ST3，和 T1 一樣六題（穩定性歸因的「原因」與「再發生」兩層都在補救後再量一次）
      { code: 'ST1_T2', type: 'likert', group: { zh: '看完 Mia 的處理後，再想一想[[以後]]的情況，你同不同意以下說法？', en: "After reading Mia's response, think again about what may happen [[in the future]]. How much do you agree with the following statements?" }, zh: 'Mia 買錯尺寸的原因，很可能在不久的將來再次出現。', en: 'It is very likely that the cause of Mia buying the wrong size will come up again in the near future.' },
      { code: 'ST2_T2', type: 'likert', zh: '買錯尺寸這個問題的原因很可能是持久的（無法消除）。', en: 'It is very likely that the cause of the wrong-size problem is permanent (it cannot be eliminated).' },
      { code: 'ST3_T2', type: 'likert', zh: '買錯尺寸這個問題的原因很可能只是暫時解決（之後還會再發生）。', en: 'It is very likely that the cause of the wrong-size problem has only been solved temporarily (it will happen again).' },
      { code: 'ST4_T2', type: 'likert', zh: 'Mia 買錯尺寸的原因，很可能會經常出現。', en: 'It is very likely that the cause of Mia buying the wrong size will occur frequently.' },
      { code: 'ST5_T2', type: 'likert', zh: '類似買錯尺寸的情況，以後很可能會再發生在 Mia 身上。', en: 'It is likely that a situation like buying the wrong size could occur again with Mia.' },
      { code: 'ST6_T2', type: 'likert', zh: '以後用 Mia 代購，很可能還會遇到買錯尺寸這種錯誤。', en: 'In the future, I am likely to experience this kind of mistake (buying the wrong size) from Mia again.' },
      // 12/31 許老師：以下檢核題從結尾檢核頁移到這裡
      { code: 'RE1', type: 'likert', group: { zh: '最後，關於整個購物情境：', en: 'Finally, about the whole shopping scenario:' },   // 12/31：移到 T2 最後，加題幹，避免接在「以後的情況」題幹下面
        zh: '我能想像自己身處這個情境。', en: 'I could imagine myself in this scenario.' },
      { code: 'RE2', type: 'likert', zh: '這個情境在現實生活中可能發生。', en: 'This scenario could happen in real life.' }
    ]
  },

  // T3：下次購買決策（老師建議全部用七點量表）
  t3: {
    title: { zh: '想像幾個月後，你的小白鞋又穿舊了，要再買一雙小白鞋', en: 'Imagine that a few months later, your white sneakers are worn out again, and you need to buy another pair of white sneakers' },   // 12/24：原本「下週」剛換到新鞋又要買不合理，改為幾個月後穿舊，和情境 2 的購買理由一致
    items: [
      { code: 'AA1', type: 'likert', zh: '下次買鞋，我願意讓 Mia 直接幫我決定並下單。', en: 'Next time I buy shoes, I am willing to let Mia decide what to buy and place the order for me.' },
      { code: 'AA2', type: 'likert', zh: '下次買鞋，我願意讓 Mia 代替我決定要買哪一雙。', en: 'Next time I buy shoes, I am willing to let Mia decide which pair to buy on my behalf.' },
      { code: 'SP1', type: 'likert', zh: '下次買鞋，我會自己挑、自己下單，不透過 Mia。', en: 'Next time I buy shoes, I will choose and order them myself without using Mia.' },
      { code: 'SP2', type: 'likert', zh: '下次買鞋，我比較想自己處理。', en: 'Next time I buy shoes, I would rather handle the purchase myself.' },
      // 12/25 新增：改寫自 Hien et al. (2024, p. 8) SWIT3（原文 less often than before；初客沒有「以前」，改為降低機率；開頭和 SP1、SP2 一致用「下次買鞋」），讓自行購買意願有三題可算信效度
      { code: 'SP3', type: 'likert', zh: '下次買鞋，我請 Mia 幫我代購的機率會降低。', en: 'Next time I buy shoes, I will be less likely to ask Mia to buy them for me.' },
      // 四種購買方式各自評分（七點可能性）；依 Wang & Lee (2026) 三種自動化程度，第 4 種自編
      { code: 'CH1A', type: 'likely', zh: '下次買鞋，你有多可能「讓 Mia 直接下單」？', en: 'Next time you buy shoes, how likely are you to let Mia place the order directly?' },
      { code: 'CH1B', type: 'likely', zh: '下次買鞋，你有多可能「讓 Mia 挑好，我確認後下單」？', en: 'Next time you buy shoes, how likely are you to let Mia choose the shoes and place the order after your confirmation?' },
      { code: 'CH1C', type: 'likely', zh: '下次買鞋，你有多可能「Mia 只推薦，我自己決定並下單」？', en: 'Next time you buy shoes, how likely are you to let Mia only recommend shoes, while you decide and order them yourself?' },
      { code: 'CH1D', type: 'likely', zh: '下次買鞋，你有多可能「不透過 Mia，自己挑、自己買」？', en: 'Next time you buy shoes, how likely are you to choose and buy the shoes yourself without Mia?' },
      // 補充：最後只能選一種（不想要可以整題刪掉）
      { code: 'CH2', type: 'choice', zh: '如果只能選一種，你會怎麼做？', en: 'If you could choose only one, what would you do?',
        opts: { zh: ['讓 Mia 直接下單', '讓 Mia 挑好，我確認後下單', 'Mia 只推薦，我自己決定並下單', '不透過 Mia，自己挑、自己買'],
                en: ['Let Mia place the order directly', 'Mia chooses the shoes, and I confirm before ordering', 'Mia only recommends, and I decide and order myself', 'Choose and buy the shoes myself without Mia'] } }
    ]
  },

  // 結尾檢核
  // 12/31 許老師：結尾檢核頁的題目都移到對應情境之後，這頁不再出現在流程中（只留停用的舊題）
  checks: {
    title: { zh: '最後幾個關於情境的問題', en: 'A few last questions about the scenario' },
    items: [
      // 12/31 第三階段：RC3 從 T2 移到 RCM 後面（放在 T2 可能讓沒拿到退款的人以為有退款）
      { code: 'RC3', type: 'likert', hidden: true,   // 12/31 許老師：和 RCM 重疊，刪除
        zh: '這次除了免費換貨，Mia 還退還了鞋款價格的 15%（NT$300）給我。', en: 'Besides the free exchange, Mia also refunded 15% of the shoe price (NT$300) to me this time.' },
      { code: 'RC1', type: 'yesno', hidden: true, zh: '除了免費換鞋（含免運費），Mia 還有退給你部分鞋款金額嗎？', en: 'Apart from the free exchange of the shoes (including free shipping), did Mia also refund part of the price of the shoes to you?' },
      { code: 'RC2', type: 'yesno', hidden: true, zh: 'Mia 有告訴你它已經新增下單前的尺寸核對嗎？', en: 'Did Mia tell you that it has added a size check before placing orders?' },
      // 12/24：改成填數字（熟客填 10 以上、初客填 0 算答對）；選項版的「1～5 次」容易讓人只數兩雙鞋
      // 12/28：初客常抄情境裡「自己下單 12 次」，改問「今天買小白鞋之前」並註明自己下單的不算
      { code: 'MC1', type: 'number', hidden: true,   // 12/31 第三階段：停用，改用 MC2 選擇題（前測很多人抄情境裡的數字）
        min: 0, max: 99, unit: { zh: '次', en: 'times' },
        zh: '在情境中，在今天買小白鞋之前，Mia 幫你代購過幾次？（只算 Mia 幫你下單的，你自己下單的不算；沒有的話請填 0。忘記的話，可以點下方按鈕回去看）',
        en: 'In the scenario, before buying the white sneakers today, how many times had Mia bought something for you? (Count only orders Mia placed for you, not orders you placed yourself; enter 0 if none. If you do not remember, click the button below to look again.)', jump: 's1' },
    ]
  },

  // 基本資料（12/16 移到篩選題之後、情境之前）
  demo: {
    title: { zh: '基本資料', en: 'Basic information' },
    items: [
      // 12/23 老師討論後新增：過去網購遇到問題的經驗（只當參考／控制變數；問題類型參考 Holloway & Beatty, 2003 的線上零售失誤分類，頁碼待核對）
      // 12/23 芊渝決定：放在第 3 頁，緊接在篩選題「你曾經在網路上購物嗎？」後面（基本資料第一題）
      { code: 'PFAIL', type: 'choice', zh: '過去一年，你在網路購物時，遇過以下任何一種問題嗎？例如：商品寄錯（款式、尺寸或數量不對）、延遲或沒有送達、商品有瑕疵或和描述不符、付款或退換貨不順利。', en: 'In the past year, have you had any of the following problems when shopping online? For example: the wrong item was sent (wrong style, size or quantity), the order was late or never arrived, the item was defective or not as described, or payment, return or exchange did not go smoothly.',
        opts: { zh: ['沒有', '1 次', '2～3 次', '4 次以上'], en: ['Never', 'Once', '2–3 times', '4 times or more'] } },
      { code: 'GENDER', type: 'choice', zh: '性別', en: 'Gender', opts: { zh: ['男', '女', '其他', '不願透露'], en: ['Male', 'Female', 'Other', 'Prefer not to say'] } },
      { code: 'AGE', type: 'choice', zh: '年齡', en: 'Age', opts: { zh: ['18～20 歲', '21～25 歲', '26～30 歲', '31～35 歲', '36～40 歲', '41～45 歲', '46～50 歲', '51 歲以上'], en: ['18–20', '21–25', '26–30', '31–35', '36–40', '41–45', '46–50', '51 or older'] } },
      // 12/16 新增：教育程度（參考學長姊論文常見的基本資料）
      { code: 'EDU', type: 'choice', zh: '教育程度', en: 'Education', opts: { zh: ['高中職以下', '大學（含專科）', '研究所以上'], en: ['High school or below', 'College or university', 'Graduate school or above'] } },
      { code: 'JOB', type: 'choice', zh: '目前身分', en: 'Current status', opts: { zh: ['學生', '上班族', '自營或自由工作者', '其他'], en: ['Student', 'Employed', 'Self-employed or freelance', 'Other'] } },
      { code: 'SHOPF', type: 'choice', zh: '你平均每個月網購幾次？', en: 'How many times a month do you shop online on average?', opts: { zh: ['不到 1 次', '1～5 次', '6～10 次', '11 次以上'], en: ['Less than once', '1–5 times', '6–10 times', '11 or more times'] } },
    ]
  }
};

// 篩選題：任何一題不符合就結束作答
const SCREEN = [
  { code: 'SCR_AGE', type: 'yesno', zh: '你已年滿 18 歲嗎？', en: 'Are you 18 years of age or older?' },
  { code: 'SCR_SHOP', type: 'yesno', zh: '你曾經在網路上購物嗎？', en: 'Have you ever shopped online?' }
];
