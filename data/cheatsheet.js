/* eslint-disable */
// 考前高頻「數字、天數、金額、核決權限、AI指標」速查表
window.CHEATSHEET_ITEMS = [
  // 天數／期限 (days)
  {
    id: 'cs-01',
    category: 'days',
    categoryLabel: '天數／期限',
    regId: 'reg-01',
    regTitle: '01 人事管理規則',
    metric: '10 日 / 3 日',
    label: '調任移交與遺漏補辦',
    detail: '接調任通知 10 日內辦妥移交（含傷亡代辦指定）；遺漏核決後 3 日內補辦。',
    source: '3.6 (p.7-8)'
  },
  {
    id: 'cs-02',
    category: 'days',
    categoryLabel: '天數／期限',
    regId: 'reg-01',
    regTitle: '01 人事管理規則',
    metric: '10 / 20 / 30 日',
    label: '資遣與自請辭職預告期',
    detail: '3月~未滿1年 10日前；1年~未滿3年 20日前；3年以上 30日前（另謀工作週給 2 日）。',
    source: '8.1 & 9.1 (p.16, p.18)'
  },
  {
    id: 'cs-03',
    category: 'days',
    categoryLabel: '天數／期限',
    regId: 'reg-01',
    regTitle: '01 人事管理規則',
    metric: '連 3 日 / 月累 6 日',
    label: '曠職免職紅線',
    detail: '未請假曠職達標應予免職（基層主管含以下由一級正主管核決）。',
    source: '5.6(2) & 10.1 (p.11, p.22)'
  },
  {
    id: 'cs-04',
    category: 'days',
    categoryLabel: '天數／期限',
    regId: 'reg-01',
    regTitle: '01 人事管理規則',
    metric: '46h / 12h / 4h',
    label: '每月與每日加班上限',
    detail: '月總加班上限 46 小時（不含特別臨時及國定假日）；休息日日限 12h、臨時日限 4h。',
    source: '5.5(3) (p.11)'
  },
  {
    id: 'cs-05',
    category: 'days',
    categoryLabel: '天數／期限',
    regId: 'reg-02',
    regTitle: '02 出入廠管理規則',
    metric: '10 小時 / 3 年',
    label: '酒測規範與未主動罰則',
    detail: '上班前 10 小時免飲酒；未主動酒測刷卡進廠員工記小過二次，廠商罰 2 萬並禁入廠 3 年。',
    source: '5.5(6) & 附件二 (p.27, p.63)'
  },
  {
    id: 'cs-06',
    category: 'days',
    categoryLabel: '天數／期限',
    regId: 'reg-03',
    regTitle: '03 資材管理規則',
    metric: '2 / 5 / 7 工作日',
    label: '材料品質檢驗期限',
    detail: '料庫官感簡易量具 2 日、檢驗通知案件 5 日、設有檢驗規範 7 工作日；複驗限 1 次。',
    source: '5.4 & 5.5 (p.17-18)'
  },
  {
    id: 'cs-07',
    category: 'days',
    categoryLabel: '天數／期限',
    regId: 'reg-05',
    regTitle: '05 工程管理規則',
    metric: '14 天 / 7 天',
    label: '工程委託答覆與圖審',
    detail: '專案受理後 14 天內答覆、一般修復 7 天內答覆；總配置圖/P&ID 7 日內確認、環安衛審圖 3 日。',
    source: '2.2 & 3.1 (p.10, p.12)'
  },
  {
    id: 'cs-08',
    category: 'days',
    categoryLabel: '天數／期限',
    regId: 'reg-06',
    regTitle: '06 營業管理準則',
    metric: '1 年 / 14 個月',
    label: '授信重簽與歸零期限',
    detail: '核准滿 1 年重簽（定存/現款/銀行保證免）；屆滿 14 個月未完成個人保證及信用額度歸零。',
    source: '4.5 (p.10-11)'
  },
  {
    id: 'cs-09',
    category: 'days',
    categoryLabel: '天數／期限',
    regId: 'reg-06',
    regTitle: '06 營業管理準則',
    metric: '45 天 / 10 年',
    label: 'S/C 裝船與交運單保存',
    detail: 'S/C 裝船期限不得超過 45 天；交運單簽收回聯與發貨聯保留 10 年；授信收款每月 10 日前（最遲 20 日）。',
    source: '6.2.6 & 7.3 & 11.1 (p.34, p.38, p.61)'
  },
  {
    id: 'cs-10',
    category: 'days',
    categoryLabel: '天數／期限',
    regId: 'reg-08',
    regTitle: '08 工作安全許可管理辦法',
    metric: '5 日 / 30 天 / 2h',
    label: '施工期間與氣體紀錄頻率',
    detail: '一般連續施工最多 5 日（不跨例假）；新擴建獨立工區最長 30 天；氣體每 2 小時記錄一次（局限/開挖連續測）。',
    source: '2.3 & 3.1.2 (p.12, p.21)'
  },

  // 金額／比例 (money)
  {
    id: 'cs-11',
    category: 'money',
    categoryLabel: '金額／比例',
    regId: 'reg-01',
    regTitle: '01 人事管理規則',
    metric: '10萬 / 100萬 / 200萬',
    label: '未明訂懲處損失分級',
    detail: '呈總經理核定：10~100萬申誡以上；100~200萬小過以上；200萬以上大過以上。',
    source: '7.2(4)B (p.15)'
  },
  {
    id: 'cs-12',
    category: 'money',
    categoryLabel: '金額／比例',
    regId: 'reg-02',
    regTitle: '02 出入廠管理規則',
    metric: '5 萬 / 2 萬 / 1 萬',
    label: '廠商入廠違規罰扣級距',
    detail: '偽造轉借證、帶火種吸菸、強行拒測/酒駕均罰 5 萬+永久禁入；未主動酒測 2 萬+禁 3 年；帶攝錄器材 1 萬。',
    source: '2.3 & 5.4 & 5.5 (p.11, p.26-27)'
  },
  {
    id: 'cs-13',
    category: 'money',
    categoryLabel: '金額／比例',
    regId: 'reg-03',
    regTitle: '03 資材管理規則',
    metric: '5% 且 2 萬元',
    label: '材料超交免核收料門檻',
    detail: '重量容積長度超交在 5%(含)且 2 萬元(含)以下免核照收；存管逾 5% 但 2 萬以下呈資材課長。',
    source: '4.2 (p.14)'
  },
  {
    id: 'cs-14',
    category: 'money',
    categoryLabel: '金額／比例',
    regId: 'reg-03',
    regTitle: '03 資材管理規則',
    metric: '4 倍 / 8 倍 / 1/2',
    label: '資材外部稽核乘數罰則',
    detail: '一般疏失依自主檢查乘 4 倍；同作業異常累計 ≧3 筆再乘 2 倍(共 8 倍)，上一級主管連坐罰合計 1/2。',
    source: '14.2 (p.33)'
  },
  {
    id: 'cs-15',
    category: 'money',
    categoryLabel: '金額／比例',
    regId: 'reg-04',
    regTitle: '04 存量管制作業辦法',
    metric: '20% / 80% 上限',
    label: '安全天數與備品總量管制',
    detail: '原物料安全天數＝購備期間×20%；備品總量管制上限比率 80%、週期「0」、強制調撥。',
    source: '2.1 & 7.2 (p.2, p.18)'
  },
  {
    id: 'cs-16',
    category: 'money',
    categoryLabel: '金額／比例',
    regId: 'reg-05',
    regTitle: '05 工程管理規則',
    metric: '74 分停權 / 100 點',
    label: '廠商評核與緊急違規罰則',
    detail: '廠商月評核低於 74 分(含)停權；緊急先施工未合規定或未呈准，經辦、上一級、一級正主管各扣 100 點。',
    source: '6.2 & 12.2 (p.22, p.35)'
  },
  {
    id: 'cs-17',
    category: 'money',
    categoryLabel: '金額／比例',
    regId: 'reg-07',
    regTitle: '07 成本管理作業',
    metric: '±30% / 30 萬元',
    label: '成本異常與 6 個月稽核',
    detail: '預設基準 ±30%；連續 6 個月超標且月固定差異＞30 萬元或變動差異率＞30% 列稽核明細表。',
    source: '異常與稽核 (p.16, p.31)'
  },
  {
    id: 'cs-18',
    category: 'money',
    categoryLabel: '金額／比例',
    regId: 'reg-08',
    regTitle: '08 工作安全許可管理辦法',
    metric: '18% / 30m / 60m',
    label: '缺氧濃度與安督距離門檻',
    detail: '氧氣低於 18% 列缺氧管制；局限空間安督視線 30 米內；搭拆架共用視線 60 公尺內（兩人不得為同一人）。',
    source: '3.1.1 & 3.3.3 (p.17-18, p.31)'
  },

  // 核決權限 (auth)
  {
    id: 'cs-19',
    category: 'auth',
    categoryLabel: '核決權限',
    regId: 'reg-01',
    regTitle: '01 人事管理規則',
    metric: '公司董事長',
    label: '人評會獎懲與貪污舞弊免職',
    detail: '未明訂獎懲提人評會（無法算損失懲處）、貪污舞弊等重大免職、停職調查終結擬處分均呈董事長核定。',
    source: '7.1 / 7.2 / 9.3 / 10.1'
  },
  {
    id: 'cs-20',
    category: 'auth',
    categoryLabel: '核決權限',
    regId: 'reg-02',
    regTitle: '02 出入廠管理規則',
    metric: '公司總經理',
    label: '免職入廠/永久解禁/例假參觀',
    detail: '企業免職人員因工程入廠、永久禁止入廠之解除、非指定路線或例假日參觀均須呈公司總經理核定。',
    source: '2.1 / 2.2 / 5.6'
  },
  {
    id: 'cs-21',
    category: 'auth',
    categoryLabel: '核決權限',
    regId: 'reg-01',
    regTitle: '01 人事管理規則',
    metric: '資深副總經理',
    label: '編制內增補與自由出入廠',
    detail: '編制內人員必須增補（超編須總經理）；自由出入廠申請、物品返廠展延逾 3 個月、解除非永久禁止入廠。',
    source: '01: 3.2 / 02: 2.1, 4.7, 5.6'
  },
  {
    id: 'cs-22',
    category: 'auth',
    categoryLabel: '核決權限',
    regId: 'reg-05',
    regTitle: '05 工程管理規則',
    metric: '經營主管副總',
    label: '特別臨時加班與重大成本工程',
    detail: '特別臨時/緊急入廠加班、二級主管請假 5 天以上、工程單項未材檢先領≧100萬、成本重大追查或目標修訂。',
    source: '01: 5.5, 10.1 / 05: 5.4 / 07: p.18'
  },

  // AI 核心概念 (ai)
  {
    id: 'cs-23',
    category: 'ai',
    categoryLabel: 'AI 核心',
    regId: 'reg-09',
    regTitle: '09 AI-1 人工智能發展',
    metric: '1956 / 2024 諾貝爾',
    label: 'AI 歷史重大年份與諾獎得主',
    detail: '1950 圖靈測試、1956 達特茅斯會議；2024 物理獎 Hinton & Hopfield，化學獎 Baker、Hassabis、Jumper (AlphaFold2)。',
    source: '發展史與諾獎補充 (p.1-3)'
  },
  {
    id: 'cs-24',
    category: 'ai',
    categoryLabel: 'AI 核心',
    regId: 'reg-09',
    regTitle: '09 AI-1 人工智能發展',
    metric: 'SVM / Softmax',
    label: '最大間隔與機率歸一化',
    detail: 'SVM 使分類間隔(Margin)最大；Softmax 映射至 (0,1) 且總和等於 1；分類分三階段：特徵提取→訓練→測試應用。',
    source: '第33-37點 (p.6)'
  },
  {
    id: 'cs-25',
    category: 'ai',
    categoryLabel: 'AI 核心',
    regId: 'reg-10',
    regTitle: '09 AI-2 人工智能專案實施',
    metric: '＞7 倍 / ±3σ (99.7%)',
    label: '樣本數量要求與離群值濾除',
    detail: 'ML 數據筆數至少超過變數 7 倍以上；Z 分數過濾 ±3σ 離群值涵括 99.7% 正常值；Z = (X-μ)/σ 轉換後均數 0、標準差 1。',
    source: 'S2 & S3 (p.9, p.17-19)'
  },
  {
    id: 'cs-26',
    category: 'ai',
    categoryLabel: 'AI 核心',
    regId: 'reg-10',
    regTitle: '09 AI-2 人工智能專案實施',
    metric: 'MAE/MAPE/MSE/RMSE',
    label: '軟儀錶迴歸誤差評估指標',
    detail: '製程品質預測屬迴歸問題；評估指標範圍 [0, +∞)，完全吻合為 0，越小精確度越高；中位數不受異常值影響。',
    source: 'S3 & S5 (p.16, p.21, p.24-25)'
  },
  {
    id: 'cs-27',
    category: 'money',
    categoryLabel: '金額／比例',
    regId: 'reg-03',
    regTitle: '03 資材管理規則',
    metric: '4 倍 / 8 倍 / 連坐 1/2',
    label: '外部稽核疏失與蓄意罰則',
    detail: '外稽一般疏失依自檢乘 4 倍減效獎；同作業達 3 筆(含)以上再乘 2 倍(共 8 倍)；上一級連坐 1/2；人為蓄意至少小過一支。',
    source: '14.2 (p.33)'
  },
  {
    id: 'cs-28',
    category: 'money',
    categoryLabel: '金額／比例',
    regId: 'reg-04',
    regTitle: '04 存量管制作業辦法',
    metric: '80% / 無條件捨去',
    label: '備品總量管制與採購量取整',
    detail: '備品總量管制上限 80%、開單週期視為「0」、採強制調撥免撥出同意；存管採購量公式計算後無條件捨去取整數。',
    source: '2.4(7) & 7.2-7.3 (p.8, p.17-19)'
  },
  {
    id: 'cs-29',
    category: 'days',
    categoryLabel: '天數／期限',
    regId: 'reg-05',
    regTitle: '05 工程管理規則',
    metric: '3 份 / 2 份 / 8 年',
    label: '竣工圖印製與光碟更新年限',
    detail: '竣工圖印製 3 份，轉錄光碟備份 2 份存防火防水恒溫控制室，每年檢視一次，每屆滿 8 年更新光碟。',
    source: '14.1 (p.44)'
  },
  {
    id: 'cs-30',
    category: 'money',
    categoryLabel: '金額／比例',
    regId: 'reg-05',
    regTitle: '05 工程管理規則',
    metric: '14 天 / 減 100 點',
    label: '緊急先施工補預算與違規罰則',
    detail: '緊急先施工接件後 14 天內補預算送總經理室技術審查小組覆核；不符範圍或未准先施工，經辦、上一級及一級正各減發 100 點。',
    source: '12.2 (p.41)'
  },
  {
    id: 'cs-31',
    category: 'auth',
    categoryLabel: '核決權限',
    regId: 'reg-07',
    regTitle: '07 成本管理作業',
    metric: '連續 6 月 / ＞30萬',
    label: '成本稽核明細表與機能組結案',
    detail: '連 6 月超基準或達目標且月固定差異＞30 萬元(或變動＞30%)，呈經營主管以上核准後，再送總管理處機能組專人及組長核准結案。',
    source: '稽核明細表 (p.24, p.31)'
  },
  {
    id: 'cs-32',
    category: 'money',
    categoryLabel: '金額／比例',
    regId: 'reg-08',
    regTitle: '08 工作安全許可管理辦法',
    metric: '30 米 / 60 公尺 / 18%',
    label: '安督距離與局限空間缺氧標準',
    detail: '局限空間安督同平面目視 30 米內可督導多件(明火另派)；搭拆架 60 公尺(含)內可共用安衛與組配主管(不可同人)；氧氣＜18% 屬缺氧。',
    source: '3.1.1 & 3.3.3 (p.17-18, p.31)'
  }
];
