/* Dữ liệu đề luyện tập B — Tiếng Anh 11, cuối kì I 2026–2027.
   Nguồn: De_luyen_tap_Tieng_Anh_11_B_co_dap_an.docx (bản có đáp án).
   Đáp án lấy theo chữ in đậm trong tệp gốc. */
(function () {
  'use strict';

  var L = 0, R = 1, W = 2;

  function q(part, prompt, options, answer, extra) {
    var o = { part: part, type: 'mcq', points: 1, prompt: prompt, options: options, answer: answer };
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) o[k] = extra[k];
    return o;
  }

  function stress(options, answer) {
    return q(L, 'Chọn từ có trọng âm chính khác với ba từ còn lại.', options, answer);
  }

  function write(prompt, answerText) {
    return { part: W, type: 'essay', prompt: prompt, answer: answerText };
  }

  var CLOZE = 'In August 1967, five countries signed a declaration that established ASEAN and opened a new chapter in regional relations. The organisation was built on the (55) ______ that cooperation could support peace, security and development. It was (56) ______ in Bangkok and has gradually grown to include ten member states. The declaration reflected a common wish (57) ______ the nations to maintain friendly relations and solve problems through discussion. Despite their differences, members have kept up regular cooperation. (58) ______, ASEAN has helped strengthen connections across Southeast Asia. Its founding document expressed (59) ______ hopes for a better future for the region.';

  var READING = 'Urban districts often experience higher temperatures than surrounding rural areas. Concrete, asphalt and dark roofs collect solar energy and keep heat for many hours, so residents may not feel much relief after sunset. One approach is to increase the amount of greenery. Trees shade streets, while parks create open spaces where air can circulate. Builders can also choose materials that reflect sunlight, such as pale roof surfaces and specially designed paving. In addition, plants on rooftops and outside walls cool their surroundings. They absorb water and release water vapour, a natural process called evapotranspiration. These green features also provide insulation and may lower the demand for cooling systems inside buildings. To achieve lasting results, local authorities need to include these ideas in wider city plans. Combining vegetation with climate-friendly construction can improve air quality, save energy and create more liveable communities.';

  function cloze(blank, options, answer) {
    return q(R, 'Chỗ trống (' + blank + ') trong đoạn văn trên.', options, answer, { passage: CLOZE });
  }

  function read(prompt, options, answer) {
    return q(R, prompt, options, answer, { passage: READING });
  }

  function arrange(body, options, answer) {
    return q(W, 'Sắp xếp các câu sau thành đoạn văn có nghĩa:\n' + body, options, answer);
  }

  function talk(body, options, answer) {
    return q(W, 'Sắp xếp các câu sau thành đoạn hội thoại có nghĩa:\n' + body, options, answer);
  }

  var questions = [
    /* ---------- Language: trọng âm (11–18) ---------- */
    stress(['discuss', 'household', 'achieve', 'suggest'], 1),
    stress(['create', 'reduce', 'culture', 'protect'], 2),
    stress(['design', 'garden', 'maintain', 'improve'], 1),
    stress(['depend', 'include', 'nature', 'promote'], 2),
    stress(['prepare', 'succeed', 'village', 'require'], 2),
    stress(['reduce', 'advice', 'public', 'attract'], 2),
    stress(['replace', 'sunlight', 'improve', 'pollute'], 1),
    stress(['modern', 'protect', 'provide', 'support'], 0),

    /* ---------- Language: từ vựng và ngữ pháp (19–46) ---------- */
    q(L, "Schools should increase students' ______ of environmental issues.",
      ['know', 'knowledge', 'known', 'knowledgeable'], 1),
    q(L, 'City planners hope to ______ an extra park beside the new apartment blocks.',
      ['develop', 'development', 'developing', 'developed'], 0),
    q(L, 'Local teenagers often take ______ in cultural exchange programmes.',
      ['care', 'part', 'turn', 'place'], 1),
    q(L, 'The government has decided ______ more charging points for electric cars.',
      ['provided', 'provide', 'providing', 'to provide'], 3),
    q(L, 'City ______ need safe pavements and convenient public transport.',
      ['dwell', 'dwelling', 'dwellings', 'dwellers'], 3),
    q(L, 'The introduction of electric buses could make a real ______ to air quality.',
      ['different', 'differently', 'difference', 'differ'], 2),
    q(L, 'Our club suggested ______ a second-hand book fair to raise money.',
      ['to organising', 'organised', 'organising', 'organise'], 2),
    q(L, "The ASEAN youth forum is going to be ______ on the school's website.",
      ['stream', 'streamed', 'streaming', 'streams'], 1),
    q(L, 'Smart traffic lights help vehicles move more ______ during rush hour.',
      ['smoothness', 'smoothly', 'smooth', 'smoothing'], 1),
    q(L, 'Her ______ in the volunteer project encouraged other students to join.',
      ['involving', 'involvement', 'involved', 'involve'], 1),
    q(L, 'The scholarship requires strong academic ______ and good communication skills.',
      ['qualifying', 'qualify', 'qualifications', 'qualified'], 2),
    q(L, 'My parents insist on ______ the doors before we go out.',
      ['locked', 'locking', 'to lock', 'lock'], 1),
    q(L, 'The clean-energy programme was ______ by several international organisations.',
      ['funded', 'fund', 'funding', 'funds'], 0),
    q(L, '______ regular exercise, teenagers may find it harder to stay healthy.',
      ['Lacking', 'Lack', 'Lacked', 'To lacking'], 0),
    q(L, 'Thanks to better facilities, the area is now more ______ for older people.',
      ['liveable', 'livability', 'live', 'liveably'], 0),
    q(L, 'You ______ pale today. Perhaps you should take a short break.',
      ['looks', 'are look', 'looking', 'look'], 3),
    q(L, 'Tall trees can give pedestrians ______ on hot afternoons.',
      ['protect', 'protectively', 'protective', 'protection'], 3),
    q(L, 'The city is building a new footbridge ______ the river.',
      ['across', 'between', 'through', 'among'], 0),
    q(L, 'Old buses produce too many harmful ______, so the city is replacing them.',
      ['emission', 'emitted', 'emitting', 'emissions'], 3),
    q(L, 'Many residents complain ______ the noise caused by heavy traffic.',
      ['to', 'about', 'for', 'with'], 1),
    q(L, 'Young people can learn useful skills by ______ in community activities.',
      ['take part', 'took part', 'taking part', 'to taking part'], 2),
    q(L, 'We have very ______ information about the new timetable, so please check the notice.',
      ['many', 'little', 'few', 'a few'], 1),
    q(L, 'The sports centre is ______ by bus from most parts of the town.',
      ['accessible', 'accessibly', 'accessibility', 'access'], 0),
    q(L, 'The science exhibition was a truly ______ opportunity for our class.',
      ['open-eye', 'eye-opening', 'opening-eyes', 'eye-opened'], 1),
    q(L, 'After ______ the instructions carefully, the group began the recycling task.',
      ['check', 'checking', 'checked', 'to check'], 1),
    q(L, 'The metro has made travelling across the city much more ______.',
      ['efficiency', 'efficiently', 'inefficiently', 'efficient'], 3),
    q(L, '______ bicycles for short journeys can reduce the number of cars on the road.',
      ['To choosing', 'Choosing', 'Choose', 'Chosen'], 1),
    q(L, 'The fruit from this garden ______ especially sweet in summer.',
      ['is tasting', 'tastes', 'has tasted', 'taste'], 1),

    /* ---------- Language: trái nghĩa / gần nghĩa (47–54) ---------- */
    q(L, 'Clean drinking water is scarce in some remote areas. Chọn từ TRÁI nghĩa với “scarce”.',
      ['rare', 'abundant', 'limited', 'insufficient'], 1),
    q(L, "The committee decided to accept the students' proposal. Chọn từ TRÁI nghĩa với “accept”.",
      ['receive', 'approve', 'reject', 'welcome'], 2),
    q(L, 'The old heating system is quite efficient. Chọn từ TRÁI nghĩa với “efficient”.',
      ['inefficient', 'useful', 'economical', 'effective'], 0),
    q(L, 'The new bridge is expected to be a permanent part of the transport network. Chọn từ TRÁI nghĩa với “permanent”.',
      ['long-term', 'lasting', 'stable', 'temporary'], 3),
    q(L, "The ceremony will commence at nine o'clock. Chọn từ GẦN nghĩa với “commence”.",
      ['begin', 'pause', 'finish', 'continue'], 0),
    q(L, 'Taking part in exchange programmes is a great benefit for teenagers. Chọn từ GẦN nghĩa với “benefit”.',
      ['risk', 'cost', 'problem', 'advantage'], 3),
    q(L, 'The project raised public awareness of air pollution. Chọn từ GẦN nghĩa với “awareness”.',
      ['doubt', 'silence', 'understanding', 'confusion'], 2),
    q(L, 'The new policy may reduce traffic congestion. Chọn từ GẦN nghĩa với “reduce”.',
      ['create', 'decrease', 'increase', 'spread'], 1),

    /* ---------- Reading: điền từ (55–59) ---------- */
    cloze(55, ['believe', 'believable', 'belief', 'believing'], 2),
    cloze(56, ['replaced', 'discovered', 'established', 'invented'], 2),
    cloze(57, ['without', 'between', 'against', 'among'], 3),
    cloze(58, ['Otherwise', 'Therefore', 'Nevertheless', 'Instead'], 1),
    cloze(59, ['share', 'sharing', 'shares', 'shared'], 3),

    /* ---------- Reading: đọc hiểu (60–64) ---------- */
    read('Which materials are said to collect solar energy and keep heat?',
      ['Trees and grass', 'Concrete, asphalt and dark roofs', 'Water and air', 'Pale roof surfaces only'], 1),
    read('According to the passage, which is NOT a benefit of trees and parks?',
      ['Providing shade', 'Allowing air to circulate', 'Creating open spaces', 'Increasing the demand for cooling systems'], 3),
    read('The word “lasting” is CLOSEST in meaning to ______.',
      ['long-term', 'temporary', 'short-term', 'uncertain'], 0),
    read('What is the MAIN IDEA of the passage?',
      ['Urban heat can be reduced through greenery and climate-friendly construction.',
        'City plans should focus only on transport.',
        'Rural communities need more air conditioning.',
        'Dark roofs are the best choice for every building.'], 0),
    read('The word “They” in the passage refers to ______.',
      ['rural areas', 'local authorities', 'plants on rooftops and outside walls', 'cooling systems'], 2),

    /* ---------- Writing: sắp xếp đoạn văn (65–72) ---------- */
    arrange(
      'a. These habits help explain why she remains active at the age of eighty-five.\n' +
      'b. My aunt cycles to work and prepares fresh meals at home.\n' +
      'c. She also makes sure that she gets enough sleep.\n' +
      'd. A balanced lifestyle is important for good health.\n' +
      'e. Besides that, she spends time outdoors every weekend.',
      ['d-b-c-e-a', 'c-b-e-a-d', 'd-c-b-e-a', 'b-d-c-a-e'], 0),
    arrange(
      'a. To sum up, helping others can benefit both volunteers and the community.\n' +
      'b. They also practise teamwork when completing tasks together.\n' +
      'c. More secondary students are joining local volunteer groups.\n' +
      'd. First, they can assist older people or younger children.\n' +
      'e. The experience may be useful when they apply for future opportunities.',
      ['c-d-b-e-a', 'c-b-d-e-a', 'b-c-d-e-a', 'd-c-b-a-e'], 0),
    arrange(
      'a. In the final stage, improved buses and trains can make travel easier.\n' +
      'b. Smart neighbourhoods use technology to improve everyday life.\n' +
      'c. Sensors can help manage traffic and street lighting.\n' +
      'd. Green areas provide places to relax and exercise.\n' +
      'e. Energy-saving buildings can also reduce pollution.',
      ['b-c-d-e-a', 'b-e-c-d-a', 'c-b-e-a-d', 'e-b-d-c-a'], 1),
    arrange(
      'a. Students can also try traditional games from other countries.\n' +
      'b. An international culture festival gives young people a chance to meet.\n' +
      'c. Each class can present a song, dish or custom.\n' +
      'd. This helps everyone become more interested in other cultures.\n' +
      'e. They can ask questions and exchange ideas during the event.',
      ['c-b-e-a-d', 'b-c-a-e-d', 'b-a-c-d-e', 'e-b-c-a-d'], 1),
    arrange(
      'a. The result is a more comfortable place for people to live.\n' +
      'b. Many towns are introducing plans to become greener.\n' +
      'c. They are planting trees along streets and beside schools.\n' +
      'd. Some areas are also improving public transport.\n' +
      'e. Residents are invited to walk or cycle for short trips.',
      ['c-b-d-a-e', 'd-b-c-e-a', 'b-d-c-a-e', 'b-c-d-e-a'], 3),
    arrange(
      'a. Consequently, family members may misunderstand one another.\n' +
      'b. Adults sometimes believe that teenagers spend too much time on their phones.\n' +
      'c. Young people say that online tools are useful for schoolwork and keeping in touch.\n' +
      'd. Each generation may have a different opinion about technology.\n' +
      'e. Open conversations can help families respect these differences.',
      ['b-d-a-c-e', 'c-b-d-a-e', 'b-c-d-a-e', 'd-b-c-e-a'], 2),
    arrange(
      "a. They may practise another language with their new friends.\n" +
      "b. Joining an international exchange can broaden a student's experience.\n" +
      'c. To begin with, participants discover different ways of life.\n' +
      'd. Overall, these experiences encourage respect between cultures.\n' +
      'e. They also improve teamwork and confidence.',
      ['e-b-c-a-d', 'b-c-a-e-d', 'c-b-e-a-d', 'b-a-c-d-e'], 1),
    arrange(
      "a. For this reason, using clean energy is important for the future.\n" +
      "b. Vehicles and factories burn fuels that release carbon dioxide.\n" +
      "c. The Earth's climate is changing as average temperatures rise.\n" +
      'd. Carbon dioxide keeps heat in the atmosphere.\n' +
      'e. The loss of forests adds to the problem.',
      ['b-c-d-e-a', 'c-b-d-e-a', 'd-c-b-e-a', 'c-e-b-d-a'], 1),

    /* ---------- Writing: sắp xếp hội thoại (73–77) ---------- */
    talk('a. Nam: I believe cycling is a good way to travel short distances.\n' +
      'b. Linh: But is it practical when the weather is bad?\n' +
      "c. Nam: That's true, but safe cycle paths can make it easier.",
      ['b-a-c', 'c-b-a', 'a-c-b', 'a-b-c'], 3),
    talk("a. An: I'm not sure we have enough time to finish the school project.\n" +
      'b. Bình: We can ask the other members to help with the research.\n' +
      'c. An: Good idea. I will contact them this afternoon.',
      ['c-a-b', 'b-a-c', 'a-b-c', 'a-c-b'], 2),
    talk('a. Teacher: Your vocabulary has improved since the start of the year.\n' +
      "b. Student: I'm glad to hear that. I review new words every evening.\n" +
      "c. Teacher: That's a good habit. Remember to use them when you speak.",
      ['b-a-c', 'c-b-a', 'a-b-c', 'a-c-b'], 2),
    talk('a. Minh: Thanks. I spent a lot of time checking the information.\n' +
      'b. Sara: Your report on greener cities was excellent.\n' +
      'c. Sara: You explained the main points in a simple way.',
      ['c-b-a', 'b-c-a', 'a-b-c', 'b-a-c'], 3),
    talk('a. Hoa: I really like your traditional dress.\n' +
      'b. Mai: Thank you. My grandmother helped me choose it.\n' +
      'c. Hoa: The pattern is beautiful, too.',
      ['c-a-b', 'b-a-c', 'a-b-c', 'a-c-b'], 2),

    /* ---------- Writing: viết lại câu (78–89) ---------- */
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nBecause the council wants to improve air quality, it is planting more street trees.',
      'Wanting to improve air quality, the council is planting more street trees.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nIf the information is shared with local families, it will reach more people.',
      'Shared with local families, the information will reach more people.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nIf electric buses are introduced on busy routes, they can reduce exhaust fumes.',
      'Introduced on busy routes, electric buses can reduce exhaust fumes.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nIf the public park is cleaned every day, it will be safer for visitors.',
      'Cleaned every day, the public park will be safer for visitors.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nBecause young people recognise the importance of exercise, they walk more often.',
      'Recognising the importance of exercise, young people walk more often.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nIt is important for students to take part in neighbourhood projects.',
      'Taking part in neighbourhood projects is important for students.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nThe volunteers managed to collect hundreds of old books.',
      'The volunteers succeeded in collecting hundreds of old books.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nI would like to learn about other cultures through an exchange programme.',
      'I am interested in learning about other cultures through an exchange programme.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nBecause she hoped to become more confident, Linh joined the speaking club.',
      'Hoping to become more confident, Linh joined the speaking club.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nIf students are encouraged by their teachers, they may become more active.',
      'Encouraged by their teachers, students may become more active.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nWhile we were exploring the old district, we saw many energy-saving buildings.',
      'Exploring the old district, we saw many energy-saving buildings.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nAs he was unfamiliar with the bus system, he asked for directions.',
      'Being unfamiliar with the bus system, he asked for directions.')
  ];

  window.BK_EN11_DE_B = {
    title: 'Đề luyện tập B — Tiếng Anh 11',
    shuffle: true,
    parts: [
      { key: 'Language', full: 'Language', meta: 'Language' },
      { key: 'Reading', full: 'Reading', meta: 'Reading' },
      { key: 'Writing', full: 'Writing', meta: 'Writing' }
    ],
    questions: questions
  };
})();
