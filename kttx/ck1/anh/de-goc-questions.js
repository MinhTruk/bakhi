/* Dữ liệu đề ôn tập gốc — Tiếng Anh 11, cuối kì I 2026–2027.
   Nguồn: De_on_tap_Tieng_Anh_11_co_dap_an.docx (bản có đáp án).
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

  var CLOZE = 'The establishment of the Association of Southeast Asian Nations (ASEAN) in 1967 marked the beginning of a journey towards peace, stability, and development in Southeast Asia. Over the past 57 years of growth and development, ASEAN has proven that the (55) __________ of peace is embedded in its very DNA. ASEAN was (56) __________ on 8 August 1967 and currently comprises 10 member states. The creation of ASEAN reflected a shared aspiration (57) __________ the countries for peace, stability, friendship, and collaborative development. Despite differences in religion and levels of development, the nations in the region have worked together closely. (58) __________, ASEAN has played a pivotal role in transforming Southeast Asia into a region characterised by peace, prosperity, and stability. In an article published to mark the 57th anniversary, Vietnamese Foreign Minister Bui Thanh Son noted that although the Bangkok Declaration of 8 August 1967 – a document that established ASEAN – was a modest two-page document, it embodied (59) __________ hopes and aspirations for lasting peace and prosperity for future generations.';

  var READING = 'As the world continues to warm, urban communities are among those that are expected to feel the brunt of the warming. Built environments not only heat up more than natural ones but also retain that heat, meaning that there is no night-time cooling. Urban greening is seen as one of the main ways of tackling the urban heat island effect, but there are also new studies that explore the potential for sustainable building materials to act as urban coolers. Things like light-colored or reflective materials, including cool roofs or reflective pavements, can reduce the absorption of solar radiation. Or, green roofs and walls whereby vegetation absorbs and evaporates water through a process known as evapotranspiration, which helps cool the surrounding air. They also provide shading and insulation, further reducing surface and ambient temperatures. Regardless of the actual materials, sustainable building materials need to be incorporated into a broader sustainable urban design approach. Incorporating green spaces, tree planting, and integrating sustainable building materials into urban planning can create more shade, increase evapotranspiration, and improve air circulation. By using principles, cities can reduce energy consumption, lower the heat island effect, improve air quality, and enhance the overall livability and sustainability of urban environments.';

  function cloze(blank, prompt, options, answer) {
    return q(R, 'Chỗ trống (' + blank + '). ' + prompt, options, answer, { passage: CLOZE });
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
    stress(['urban', 'support', 'release', 'adapt'], 0),
    stress(['issue', 'impact', 'balance', 'reduce'], 3),
    stress(['sensor', 'apply', 'current', 'private'], 1),
    stress(['global', 'healthy', 'dweller', 'promote'], 3),
    stress(['relation', 'atmosphere', 'energy', 'positive'], 0),
    stress(['emission', 'vitamin', 'consequence', 'privacy'], 0),
    stress(['electric', 'nutrient', 'leadership', 'consequence'], 0),
    stress(['represent', 'operate', 'celebrate', 'positive'], 0),

    /* ---------- Language: từ vựng và ngữ pháp (19–46) ---------- */
    q(L, 'Carbon dioxide is one of the __________ produced by human activities.',
      ['fossil fuels', 'energy', 'greenhouse gases', 'waste'], 2),
    q(L, 'Future cities will use AI technology to __________ more efficiently.',
      ['operational', 'operate', 'operation', 'operationally'], 1),
    q(L, 'Her doctor suggested __________ a more balanced diet to keep fit.',
      ['to have', 'having', 'had', 'have'], 1),
    q(L, 'Rooftop farming is one of the most effective ways to __________ room for biodiversity in green cities.',
      ['make', 'arrange', 'spend', 'build'], 0),
    q(L, '__________ by both schools and parents, the young generation will prepare better for their future.',
      ['Educating', 'Educated', 'Educate', 'To educate'], 1),
    q(L, 'The burning of __________ like coal and gas has caused an increase in the amount of CO2 in the atmosphere.',
      ['fossil fuels', 'energy', 'greenhouses', 'waste'], 0),
    q(L, 'We need to be __________ speakers because every company appreciates the ability to present ideas.',
      ['confide', 'confidence', 'confident', 'confidently'], 2),
    q(L, 'Young people usually enjoy __________ in a smart city with the help of advanced technology.',
      ['living', 'lived', 'to live', 'live'], 0),
    q(L, 'The city plans to cut down some old buildings to __________ room for a new park.',
      ['make', 'arrange', 'spend', 'build'], 3),
    q(L, '__________ too much fast food, my sister gained 10 kilograms during the summer vacation.',
      ['Eating', 'Ate', 'Eaten', 'To eat'], 0),
    q(L, 'Smart sensors help city planners __________ traffic more efficiently.',
      ['manage', 'management', 'manager', 'manageable'], 0),
    q(L, 'Many young city __________ prefer cycling to using public transport.',
      ['dwellers', 'dwelling', 'dwellings', 'dwell'], 0),
    q(L, 'Many experts inform the public about the danger of harmful substances, but few people __________ the warning seriously.',
      ['take', 'make', 'do', 'get'], 0),
    q(L, 'To be qualified for the ASEAN scholarship, students need good __________ and leadership skills.',
      ['qualify', 'qualified', 'qualifications', 'qualifying'], 2),
    q(L, 'Young people can contribute __________ the community by taking part in volunteering programmes.',
      ['to', 'for', 'with', 'on'], 0),
    q(L, 'Her contribution to the __________ exchange programme was highly appreciated by the organisers.',
      ['cultural', 'culture', 'cultured', 'culturally'], 0),
    q(L, 'The important conference will __________ live-streamed so that students from other countries can watch it.',
      ['be', 'been', 'being', 'is'], 0),
    q(L, 'They decide __________ the youth conference so that more people can join online.',
      ['live-stream', 'to live-stream', 'live-streaming', 'live-streamed'], 1),
    q(L, 'This soup __________ delicious. I think the chef has added some special spices.',
      ['tastes', 'is tasting', 'tasted', 'has tasted'], 0),
    q(L, 'You __________ tired today. Did you sleep well last night?',
      ['look', 'are looking', 'looked', 'have looked'], 1),
    q(L, 'It is __________ that more city dwellers now prefer public transport to private cars.',
      ['surprising', 'surprised', 'unsurprising', 'surprise'], 0),
    q(L, 'Factories release a lot of __________ into the air every day.',
      ['pollutants', 'pollution', 'polluted', 'pollute'], 1),
    q(L, 'The trip to Singapore was a truly __________ experience for many Vietnamese students.',
      ['eye-opening', 'eye-opened', 'open-eyed', 'opening-eye'], 0),
    q(L, 'Good infrastructure helps a city operate more __________ and become more liveable.',
      ['efficient', 'efficiently', 'efficiency', 'inefficient'], 1),
    q(L, 'There is __________ time left, so we must plan for the next project carefully.',
      ['a little', 'few', 'many', 'a few'], 0),
    q(L, 'Many teenagers dream of __________ successful entrepreneurs in the future.',
      ['becoming', 'to become', 'become', 'becomes'], 0),
    q(L, 'My parents insist on __________ my homework before watching TV.',
      ['checking', 'check', 'to check', 'checks'], 0),
    q(L, '__________ farming in roof gardens, vertical gardens can help reduce the urban heat.',
      ['In addition to', 'However', 'Although', 'Because'], 0),

    /* ---------- Language: trái nghĩa / gần nghĩa (47–54) ---------- */
    q(L, 'Jane found herself in conflict with her parents over her future career. Chọn từ TRÁI nghĩa với “conflict”.',
      ['disagreement', 'harmony', 'controversy', 'fighting'], 1),
    q(L, 'It is unsurprising that many young people prefer living in smart cities nowadays. Chọn từ TRÁI nghĩa với “unsurprising”.',
      ['expected', 'predictable', 'surprising', 'natural'], 2),
    q(L, 'Using renewable energy is a sustainable solution to climate change. Chọn từ TRÁI nghĩa với “sustainable”.',
      ['temporary', 'long-lasting', 'effective', 'practical'], 0),
    q(L, 'Factories release a lot of harmful substances into the environment. Chọn từ TRÁI nghĩa với “harmful”.',
      ['beneficial', 'toxic', 'dangerous', 'poisonous'], 0),
    q(L, 'Lack of sleep can lead to many health problems. Chọn từ GẦN nghĩa với “lead to”.',
      ['prevent', 'solve', 'result from', 'cause'], 3),
    q(L, 'The trip to Singapore was an eye-opening experience for many Vietnamese students. Chọn từ GẦN nghĩa với “eye-opening”.',
      ['boring', 'enlightening', 'ordinary', 'disappointing'], 1),
    q(L, 'Life expectancy has generally increased over the past few decades. Chọn từ GẦN nghĩa với “life expectancy”.',
      ['protection', 'treatment', 'longevity', 'strength'], 2),
    q(L, 'Sustainable building materials can enhance the livability of urban environments. Chọn từ GẦN nghĩa với “enhance”.',
      ['reduce', 'improve', 'damage', 'limit'], 1),

    /* ---------- Reading: điền từ (55–59) ---------- */
    cloze(55, 'Chọn phương án đúng nhất cho chỗ trống.', ['culture', 'cultural', 'culturally', 'cultures'], 0),
    cloze(56, 'Chọn phương án đúng nhất cho chỗ trống.', ['made', 'built', 'founded', 'created'], 2),
    cloze(57, 'Chọn phương án đúng nhất cho chỗ trống.', ['between', 'among', 'by', 'about'], 1),
    cloze(58, 'Chọn phương án đúng nhất cho chỗ trống.', ['As a result', 'However', 'Because', 'Although'], 0),
    cloze(59, 'Chọn phương án đúng nhất cho chỗ trống.', ['much', 'many', 'little', 'every'], 1),

    /* ---------- Reading: đọc hiểu (60–64) ---------- */
    read('According to the passage, which areas are expected to feel the brunt of the warming?',
      ['Built environments', 'Natural environments', 'Urban communities', 'Green spaces'], 2),
    read('The word “they” in paragraph 3 refers to __________.',
      ['light-colored or reflective materials', 'sustainable building materials', 'green roofs and walls', 'urban communities'], 2),
    read('What is NOT a benefit of integrating green spaces into urban planning?',
      ['Creating more shade', 'Improving air circulation', 'Increasing evapotranspiration', 'Raising urban temperatures'], 3),
    read('The word “enhance” in the last paragraph is closest in meaning to __________.',
      ['reduce', 'improve', 'damage', 'limit'], 1),
    read('Which is the MAIN IDEA of the passage?',
      ['Urban areas are becoming hotter because of global warming.',
        'Green spaces and plants play an important role in cities.',
        'Sustainable materials and urban design help reduce heat in cities.',
        'Experts are studying new ways to build modern cities.'], 2),

    /* ---------- Writing: sắp xếp đoạn văn (65–72) ---------- */
    arrange(65,
      'a. In conclusion, understanding each other can help reduce conflicts between generations.\n' +
      'b. Nowadays, parents often think teenagers spend too much time on social media.\n' +
      'c. However, teenagers argue that they need technology to study and communicate with friends.\n' +
      'd. As a result, misunderstandings between parents and teenagers sometimes happen.\n' +
      'e. This difference in opinion often causes arguments at home.',
      ['b-c-e-d-a', 'b-c-d-e-a', 'c-b-e-d-a', 'b-e-c-d-a'], 0),
    arrange(66,
      'a. In conclusion, understanding different views on technology can help reduce the generation gap.\n' +
      'b. However, many parents worry that their children spend too much time using smartphones.\n' +
      'c. Nowadays, teenagers believe technology helps them study and communicate better.\n' +
      'd. As a result, conflicts between parents and teenagers sometimes happen.\n' +
      'e. They also use online tools to complete school projects more effectively.',
      ['c-e-b-d-a', 'b-c-d-e-a', 'c-b-e-d-a', 'c-e-d-b-a'], 2),
    arrange(67,
      'a. Finally, cities should invest more in public transport to reduce traffic jams.\n' +
      'b. First of all, high-rise buildings help save land in crowded urban areas.\n' +
      'c. Smart cities offer many advantages for residents.\n' +
      'd. In addition, green spaces improve air quality and quality of life.\n' +
      'e. Moreover, smart sensors can manage traffic more efficiently.',
      ['c-b-d-e-a', 'c-b-e-d-a', 'b-c-d-e-a', 'c-e-b-d-a'], 0),
    arrange(68,
      'a. Moreover, they can practise English with students from other ASEAN countries.\n' +
      'b. Taking part in cultural exchange programmes brings many benefits.\n' +
      'c. Firstly, young people learn about different cultures and traditions.\n' +
      'd. In short, such programmes help promote friendship and mutual understanding.\n' +
      'e. They also develop important soft skills such as teamwork and communication.',
      ['b-c-a-e-d', 'b-c-e-a-d', 'c-b-a-e-d', 'b-a-c-e-d'], 1),
    arrange(69,
      'a. Therefore, we should use more renewable energy sources.\n' +
      'b. Burning fossil fuels releases a large amount of greenhouse gases.\n' +
      'c. Global warming is becoming a serious threat to our planet.\n' +
      'd. These gases trap heat in the atmosphere and cause the temperature to rise.\n' +
      'e. In addition, deforestation makes the problem even worse.',
      ['c-b-d-e-a', 'c-b-e-d-a', 'b-c-d-e-a', 'c-e-b-d-a'], 0),
    arrange(70,
      'a. In conclusion, a healthy lifestyle is the key to a long life.\n' +
      'b. He also goes to bed early and avoids junk food.\n' +
      'c. My grandfather exercises every morning and eats a lot of vegetables.\n' +
      'd. That is why he is still full of energy at the age of 90.\n' +
      'e. Moreover, he never smokes or drinks alcohol.',
      ['c-b-e-d-a', 'c-e-b-d-a', 'b-c-e-d-a', 'c-b-d-e-a'], 0),
    arrange(71,
      'a. As a result, the city becomes more liveable and attractive to young people.\n' +
      'b. First, the government improves public transport and builds more parks.\n' +
      'c. Many cities are trying to become smarter and greener.\n' +
      'd. In addition, they install smart sensors to manage traffic and energy use.\n' +
      'e. Finally, citizens are encouraged to use bicycles and electric vehicles.',
      ['c-b-d-e-a', 'c-b-e-d-a', 'b-c-d-e-a', 'c-d-b-e-a'], 0),
    arrange(72,
      'a. In short, volunteering helps young people grow and contribute to society.\n' +
      'b. Secondly, they learn how to work in a team and solve real-life problems.\n' +
      'c. Many students decide to take part in volunteering activities.\n' +
      'd. Firstly, they can help people in need and make a positive impact.\n' +
      'e. Moreover, volunteering looks good on their CVs when they apply for jobs.',
      ['c-d-b-e-a', 'c-d-e-b-a', 'd-c-b-e-a', 'c-b-d-e-a'], 0),

    /* ---------- Writing: sắp xếp hội thoại (73–76) ---------- */
    talk('a. Mai: Thank you. That’s very kind of you to say so.\n' +
      'b. Nam: Your presentation on smart cities was really impressive!\n' +
      'c. Nam: I think you have spent a lot of time preparing for it.',
      ['a-b-c', 'b-a-c', 'b-c-a', 'c-b-a'], 2),
    talk('a. Lan: You look great in that dress! It really suits you.\n' +
      'b. Hoa: Thanks, Lan. I bought it yesterday for the ASEAN cultural day.\n' +
      'c. Lan: You have a very good sense of fashion.',
      ['a-b-c', 'b-a-c', 'a-c-b', 'c-a-b'], 0),
    talk('a. Tom: I’m absolutely sure that renewable energy is the best solution.\n' +
      'b. Linda: Are you certain about that? Some people still doubt its effectiveness.\n' +
      'c. Tom: Yes, I’m positive. Many countries have already succeeded with it.',
      ['a-b-c', 'b-a-c', 'a-c-b', 'c-a-b'], 1),
    talk('a. Hoa: I’m not sure if we can finish the project on time.\n' +
      'b. Nam: Don’t worry. I’m quite certain that we will manage it.\n' +
      'c. Hoa: I hope you’re right. We’ve still got a lot of work to do.',
      ['a-b-c', 'b-a-c', 'a-c-b', 'c-b-a'], 0),

    /* ---------- Writing: viết lại câu (78–89) ---------- */
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nIt is important for students to take part in volunteering activities.',
      'Taking part in volunteering activities is important for students.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nThey managed to start a youth programme in Southeast Asia.',
      'They succeeded in starting a youth programme in Southeast Asia.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nI would like to play badminton with our close friends every day.',
      'I am interested in playing badminton with our close friends every day.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nShe finishes her homework early, so she goes out with her friends.',
      'Finishing her homework early, she goes out with her friends.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nBecause he knows the risks of smoking, my uncle stops burning straw.',
      'Knowing the risks of smoking, my uncle stops burning straw.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nNam walks across the schoolyard, and he suddenly sees a small wallet.',
      'Walking across the schoolyard, he suddenly sees a small wallet.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nMany students want to improve communication skills, so they join the English club.',
      'Wanting to improve communication skills, many students join the English club.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nNam understands the importance of exercise, so he changes his lifestyle.',
      'Understanding the importance of exercise, Nam changes his lifestyle.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nIf carbon dioxide is produced in huge amounts, it causes air pollution and climate change.',
      'Produced in huge amounts, carbon dioxide causes air pollution and climate change.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nWe were given enough information about the causes of global warming, so we started our report.',
      'Given enough information about the causes of global warming, we started our report.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nIf the city is designed with many green spaces, it becomes more liveable.',
      'Designed with many green spaces, the city becomes more liveable.'),
    write('Viết lại câu sau sao cho nghĩa không đổi, dùng V-ing hoặc phân từ:\nBecause the students were educated by both schools and parents, they prepared better for the future.',
      'Educated by both schools and parents, the students prepared better for the future.')
  ];

  window.BK_EN11_DE_GOC = {
    title: 'Đề ôn tập cuối kì I — Tiếng Anh 11',
    shuffle: true,
    parts: [
      { key: 'Language', full: 'Language', meta: 'Language' },
      { key: 'Reading', full: 'Reading', meta: 'Reading' },
      { key: 'Writing', full: 'Writing', meta: 'Writing' }
    ],
    questions: questions
  };
})();
