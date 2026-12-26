/* Dữ liệu đề luyện tập A — Tiếng Anh 11, cuối kì I 2026–2027.
   Nguồn: De_luyen_tap_Tieng_Anh_11_A_co_dap_an.docx (bản có đáp án).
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

  var CLOZE = 'The Association of Southeast Asian Nations (ASEAN) was created in 1967 to encourage peace and cooperation in the region. Since then, its members have shown that a shared (55) ______ of cooperation can help countries work towards common goals. ASEAN was (56) ______ on 8 August 1967 and now brings together ten countries. Its establishment reflected a shared commitment (57) ______ member countries to friendship, stability and economic progress. Although the countries have different histories and traditions, they have continued to work together. (58) ______, ASEAN has become an important organisation in Southeast Asia. The founding declaration also represented (59) ______ ambitions for a peaceful and prosperous future.';

  var READING = 'As temperatures rise around the world, cities are particularly at risk because buildings and roads absorb heat during the day and release it slowly at night. This makes some urban areas much warmer than nearby countryside. Planting trees and creating parks are useful ways to cool these places. Other solutions include using reflective roofs and light-coloured pavements, which send more sunlight away instead of absorbing it. Green roofs and walls offer another benefit: plants take in water and release it into the air through evapotranspiration. This process helps lower the temperature around buildings. Vegetation also gives shade and can reduce the need for air conditioning. Experts explain that no single solution is enough. City planners should combine green spaces, trees and suitable building materials. Such plans can improve air movement, reduce energy use and make neighbourhoods healthier and more pleasant to live in.';

  function cloze(blank, options, answer) {
    return q(R, 'Chỗ trống (' + blank + ') trong đoạn văn trên.', options, answer, { passage: CLOZE });
  }

  function read(prompt, options, answer) {
    return q(R, prompt, options, answer, { passage: READING });
  }

  function arrange(number, body, options, answer) {
    return q(W, 'Sắp xếp các câu sau thành đoạn văn có nghĩa:\n' + body, options, answer);
  }

  function talk(body, options, answer) {
    return q(W, 'Sắp xếp các câu sau thành đoạn hội thoại có nghĩa:\n' + body, options, answer);
  }

  var questions = [
    /* ---------- Language: trọng âm (11–18) ---------- */
    stress(['protect', 'support', 'healthy', 'provide'], 2),
    stress(['suggest', 'achieve', 'discuss', 'household'], 3),
    stress(['private', 'agree', 'prefer', 'complete'], 0),
    stress(['attract', 'maintain', 'adapt', 'village'], 3),
    stress(['reduce', 'prepare', 'sunlight', 'pollute'], 2),
    stress(['improve', 'achieve', 'climate', 'release'], 2),
    stress(['nature', 'include', 'promote', 'depend'], 0),
    stress(['machine', 'design', 'rebuild', 'traffic'], 3),

    /* ---------- Language: từ vựng và ngữ pháp (19–46) ---------- */
    q(L, 'Local people are becoming more concerned ______ the amount of plastic waste.',
      ['at', 'for', 'with', 'about'], 3),
    q(L, 'The local authority plans ______ solar panels on the roofs of public buildings.',
      ['to install', 'install', 'installed', 'installing'], 0),
    q(L, 'The campaign hopes to raise public ______ of the need to save electricity.',
      ['unaware', 'awarenesses', 'aware', 'awareness'], 3),
    q(L, '______ public transport more often can help lower air pollution.',
      ['To using', 'Use', 'Using', 'Used'], 2),
    q(L, 'New trees provide useful ______ from the strong summer sun.',
      ['shady', 'shading', 'shade', 'shadowy'], 2),
    q(L, 'Having ______ the safety rules, the teenagers started their tree-planting activity.',
      ['to read', 'reads', 'reading', 'read'], 3),
    q(L, 'The council wants to make room ______ a community garden near the station.',
      ['to', 'for', 'at', 'with'], 1),
    q(L, 'Factories should use cleaner technology to reduce harmful ______ into the air.',
      ['emission', 'emitted', 'emissions', 'emitting'], 2),
    q(L, 'The visit to the renewable-energy centre was an ______ experience for our class.',
      ['opening-eye', 'eye-opening', 'open-eyed', 'eye-opened'], 1),
    q(L, 'The organisers praised the volunteers for their active ______ in the event.',
      ['participate', 'participant', 'participating', 'participation'], 3),
    q(L, 'The new cycling scheme may have a positive ______ on traffic in the town.',
      ['affect', 'effective', 'effectively', 'effect'], 3),
    q(L, 'There is no point ______ the lights on when nobody is in the room.',
      ['to leave', 'leave', 'left', 'leaving'], 3),
    q(L, 'People who live in towns and cities are often called urban ______.',
      ['dwell', 'dwelling', 'dwellers', 'dwellings'], 2),
    q(L, 'The student conference will be ______ online for schools in other countries.',
      ['broadcasting', 'broadcast', 'broadcasted', 'broadcasts'], 1),
    q(L, '______ enough parks nearby, the neighbourhood can feel crowded and noisy.',
      ['Lacked', 'To lack', 'Lacking', 'Lack'], 2),
    q(L, 'You ______ rather tired today. Have you had a busy week?',
      ['are looking', 'looked', 'looks', 'look'], 3),
    q(L, 'Every student is encouraged to take ______ in the school clean-up day.',
      ['care', 'action', 'place', 'part'], 3),
    q(L, 'The tree-planting event was ______ by several local companies.',
      ['support', 'supportive', 'supported', 'supporting'], 2),
    q(L, 'The new library is fully ______ to people using wheelchairs.',
      ['accessible', 'access', 'accessibility', 'accessibly'], 0),
    q(L, 'This vegetable soup ______ delicious. What ingredients did you use?',
      ['has tasted', 'taste', 'tastes', 'is tasting'], 2),
    q(L, 'With better public services, the district has become more ______ for families.',
      ['liveably', 'liveability', 'liveable', 'live'], 2),
    q(L, 'My teacher recommended ______ a reusable bottle instead of buying plastic ones.',
      ['carrying', 'to carrying', 'carry', 'carried'], 0),
    q(L, 'Applicants for the youth programme must have the necessary ______.',
      ['qualify', 'qualified', 'qualifying', 'qualifications'], 3),
    q(L, 'A reliable bus service makes daily travel more ______ for city residents.',
      ['conveniently', 'conveniences', 'convenience', 'convenient'], 3),
    q(L, 'A navigation app can help drivers choose the ______ route to the city centre.',
      ['quick', 'quicker', 'quickly', 'quickest'], 3),
    q(L, 'Many students enjoy ______ in activities that support older residents.',
      ['to volunteer', 'volunteered', 'volunteering', 'volunteer'], 2),
    q(L, 'The neighbourhood project aims to ______ more green areas around local schools.',
      ['creation', 'create', 'creatively', 'creative'], 1),
    q(L, 'There is ______ time left before the bus leaves, so we should hurry.',
      ['little', 'few', 'a few', 'many'], 0),

    /* ---------- Language: trái nghĩa / gần nghĩa (47–54) ---------- */
    q(L, 'The number of people using buses has increased since the new route opened. Chọn từ TRÁI nghĩa với “increased”.',
      ['fallen', 'risen', 'grown', 'climbed'], 0),
    q(L, 'The local council plans to expand the cycling network next year. Chọn từ TRÁI nghĩa với “expand”.',
      ['develop', 'reduce', 'extend', 'increase'], 1),
    q(L, 'The streets are often crowded during the morning rush hour. Chọn từ TRÁI nghĩa với “crowded”.',
      ['packed', 'empty', 'busy', 'full'], 1),
    q(L, 'Some chemicals from factories are harmful to fish and other wildlife. Chọn từ TRÁI nghĩa với “harmful”.',
      ['dangerous', 'toxic', 'poisonous', 'harmless'], 3),
    q(L, 'The school wants to preserve its old library building. Chọn từ GẦN nghĩa với “preserve”.',
      ['replace', 'protect', 'damage', 'remove'], 1),
    q(L, 'Young volunteers can contribute to the development of their neighbourhood. Chọn từ GẦN nghĩa với “contribute to”.',
      ['take away', 'refuse', 'avoid', 'help'], 3),
    q(L, 'Clean water is essential for every community. Chọn từ GẦN nghĩa với “essential”.',
      ['necessary', 'optional', 'unusual', 'expensive'], 0),
    q(L, 'Green roofs can enhance the quality of urban life. Chọn từ GẦN nghĩa với “enhance”.',
      ['improve', 'limit', 'harm', 'reduce'], 0),

    /* ---------- Reading: điền từ (55–59) ---------- */
    cloze(55, ['spirited', 'spirit', 'spiritual', 'spirits'], 1),
    cloze(56, ['invented', 'produced', 'founded', 'discovered'], 2),
    cloze(57, ['among', 'by', 'between', 'about'], 0),
    cloze(58, ['For example', 'However', 'Although', 'As a result'], 3),
    cloze(59, ['collective', 'collection', 'collecting', 'collect'], 0),

    /* ---------- Reading: đọc hiểu (60–64) ---------- */
    read('Which of the following is NOT mentioned as a way to cool cities?',
      ['Using reflective roofs', 'Building more roads', 'Planting trees', 'Creating parks'], 1),
    read('According to the passage, why can urban areas remain warm at night?',
      ['Parks absorb all the sunlight.', 'Buildings and roads release stored heat slowly.',
        'Trees produce heat after sunset.', 'The countryside has more traffic.'], 1),
    read('What is the MAIN IDEA of the passage?',
      ['Cities should stop building new houses.',
        'Air conditioning is the only way to reduce urban heat.',
        'A combination of green spaces and suitable materials can make cities cooler.',
        'Rural areas have more buildings than cities.'], 2),
    read('The word “This” in the passage refers to ______.',
      ['the planting of trees', 'the use of air conditioning', 'the slow release of heat at night', 'the movement of people'], 2),
    read('The word “pleasant” is CLOSEST in meaning to ______.',
      ['dangerous', 'comfortable', 'crowded', 'expensive'], 1),

    /* ---------- Writing: sắp xếp đoạn văn (65–72) ---------- */
    arrange(65,
      'a. In short, volunteering helps teenagers become active members of society.\n' +
      'b. Secondly, they learn to cooperate and solve practical problems.\n' +
      'c. Many students choose to volunteer in their free time.\n' +
      'd. Firstly, they can support people who need assistance.\n' +
      'e. Moreover, this experience can strengthen their CVs.',
      ['b-c-d-e-a', 'd-c-b-a-e', 'c-d-b-e-a', 'c-b-d-e-a'], 2),
    arrange(66,
      'a. Moreover, visitors can learn about the food and music of other nations.\n' +
      'b. An ASEAN cultural day is a useful way to bring students together.\n' +
      'c. At first, each group can introduce a traditional custom.\n' +
      'd. As a result, students become more open-minded.\n' +
      'e. They may also share stories about their hometowns.',
      ['b-c-e-a-d', 'c-b-a-e-d', 'e-b-c-a-d', 'b-e-c-d-a'], 0),
    arrange(67,
      'a. Therefore, countries should invest more in renewable energy.\n' +
      'b. Burning coal and oil releases greenhouse gases.\n' +
      'c. Global warming is a serious challenge for the planet.\n' +
      'd. These gases trap heat and raise the Earth’s temperature.\n' +
      'e. Cutting down forests makes the situation worse.',
      ['b-c-d-a-e', 'e-c-b-d-a', 'c-d-b-e-a', 'c-b-d-e-a'], 3),
    arrange(68,
      'a. They can also practise speaking with students from other countries.\n' +
      'b. Cultural exchange projects bring several benefits to young people.\n' +
      'c. First, participants learn about unfamiliar customs and traditions.\n' +
      'd. In short, these activities build friendship and understanding.\n' +
      'e. Working in a team also develops useful communication skills.',
      ['b-c-a-e-d', 'e-b-c-a-d', 'c-b-e-a-d', 'b-a-c-d-e'], 0),
    arrange(69,
      'a. In conclusion, healthy daily habits can support a long life.\n' +
      'b. He also sleeps early and avoids too much fast food.\n' +
      'c. My grandfather walks every morning and eats plenty of vegetables.\n' +
      'd. That is why he still has lots of energy at ninety.\n' +
      'e. In addition, he never smokes.',
      ['e-c-b-d-a', 'c-b-e-d-a', 'b-c-d-e-a', 'c-e-b-a-d'], 1),
    arrange(70,
      'a. As a result, the neighbourhood becomes cleaner and more attractive.\n' +
      'b. First, the city adds more trees and creates small parks.\n' +
      'c. Many local areas are working to become greener.\n' +
      'd. In addition, residents are encouraged to sort their rubbish.\n' +
      'e. Finally, safe cycle lanes make short journeys easier.',
      ['d-c-b-e-a', 'c-d-b-e-a', 'c-b-d-e-a', 'b-c-d-a-e'], 2),
    arrange(71,
      'a. In the end, listening patiently can help both sides understand one another.\n' +
      'b. Parents sometimes worry about how long teenagers spend online.\n' +
      'c. Teenagers explain that digital tools support their learning and friendships.\n' +
      'd. Different opinions may lead to tension at home.\n' +
      'e. Talking openly is therefore important for family relationships.',
      ['d-b-c-e-a', 'c-b-e-d-a', 'b-d-c-a-e', 'b-c-d-e-a'], 3),
    arrange(72,
      'a. Finally, better public transport can reduce the number of private cars.\n' +
      'b. Tall buildings allow cities to use limited land more carefully.\n' +
      'c. Smart cities can offer a better quality of life.\n' +
      'd. Parks and trees also make neighbourhoods healthier.\n' +
      'e. Digital sensors help control traffic and save energy.',
      ['e-c-b-d-a', 'c-b-e-d-a', 'b-c-d-e-a', 'c-e-b-a-d'], 1),

    /* ---------- Writing: sắp xếp hội thoại (73–77) ---------- */
    talk('a. Hoa: I’m worried that our group may not finish the project by Friday.\n' +
      'b. Nam: Don’t panic. We can divide the remaining tasks.\n' +
      'c. Hoa: I hope so. We still need to prepare the final slides.',
      ['b-a-c', 'a-c-b', 'c-a-b', 'a-b-c'], 3),
    talk('a. Tom: I think solar power is a useful choice for the future.\n' +
      'b. Linda: Do you really think it can meet our energy needs?\n' +
      'c. Tom: Yes. Many places are already using it successfully.',
      ['a-b-c', 'b-a-c', 'a-c-b', 'c-b-a'], 0),
    talk('a. Lan: That jacket looks great on you.\n' +
      'b. Hoa: Thanks! I bought it for the school culture day.\n' +
      'c. Lan: The colour matches your outfit very well.',
      ['a-b-c', 'a-c-b', 'c-a-b', 'b-a-c'], 0),
    talk('a. Mai: Thank you. I practised the presentation several times.\n' +
      'b. Alex: Your talk about clean energy was really clear.\n' +
      'c. Alex: The examples made the topic easy to understand.',
      ['b-c-a', 'c-b-a', 'a-b-c', 'b-a-c'], 3),
    talk('a. Teacher: Your speaking has become much clearer this term.\n' +
      'b. Student: Thank you. I have been practising after class.\n' +
      'c. Teacher: Keep it up, and you will make even more progress.',
      ['c-b-a', 'a-c-b', 'a-b-c', 'b-a-c'], 2),

    /* ---------- Writing: viết lại câu (78–89) ---------- */
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nI would like to work with volunteers from other countries.',
      'I am interested in working with volunteers from other countries.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nIf the community garden is maintained regularly, it will remain attractive.',
      'Maintained regularly, the community garden will remain attractive.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nBecause he wanted to improve his English, Nam joined an exchange club.',
      'Wanting to improve his English, Nam joined an exchange club.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nIt is useful for teenagers to join local clean-up campaigns.',
      'Joining local clean-up campaigns is useful for teenagers.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nBecause residents understand the value of recycling, they sort their rubbish carefully.',
      'Understanding the value of recycling, residents sort their rubbish carefully.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nWhile they were walking through the city centre, they noticed several green roofs.',
      'Walking through the city centre, they noticed several green roofs.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nOur class managed to organise an ASEAN culture fair.',
      'Our class succeeded in organising an ASEAN culture fair.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nIf young people are given clear advice, they can make better decisions.',
      'Given clear advice, young people can make better decisions.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nAs she did not know the way, she asked a local resident for help.',
      'Not knowing the way, she asked a local resident for help.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nIf solar panels are installed on public buildings, they can lower electricity costs.',
      'Installed on public buildings, solar panels can lower electricity costs.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nBecause the city wants to lower air pollution, it is adding more cycle lanes.',
      'Wanting to lower air pollution, the city is adding more cycle lanes.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nIf the safety rules are followed carefully, they will prevent accidents.',
      'Followed carefully, the safety rules will prevent accidents.')
  ];

  window.BK_EN11_DE_A = {
    title: 'Đề luyện tập A — Tiếng Anh 11',
    shuffle: true,
    parts: [
      { key: 'Language', full: 'Language', meta: 'Language' },
      { key: 'Reading', full: 'Reading', meta: 'Reading' },
      { key: 'Writing', full: 'Writing', meta: 'Writing' }
    ],
    questions: questions
  };
})();
