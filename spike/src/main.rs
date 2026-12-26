use leptos::prelude::*;
use serde::{Deserialize, Serialize};
use wasm_bindgen::prelude::*;

const STORE_KEY: &str = "bkQuiz:anh11-de-a:spike1";

#[derive(Deserialize, Clone)]
struct Part {
    key: String,
    full: String,
    #[serde(default)]
    meta: Option<String>,
}

#[derive(Deserialize, Clone)]
#[serde(untagged)]
enum Answer {
    Index(i64),
    Text(String),
}

#[derive(Deserialize, Clone)]
struct Question {
    part: usize,
    #[serde(rename = "type")]
    kind: String,
    #[serde(default)]
    points: f64,
    prompt: String,
    #[serde(default)]
    options: Vec<String>,
    #[serde(default)]
    answer: Option<Answer>,
    #[serde(default)]
    passage: Option<String>,
}

#[derive(Deserialize, Clone)]
struct Data {
    title: String,
    #[serde(default)]
    shuffle: bool,
    parts: Vec<Part>,
    questions: Vec<Question>,
}

#[derive(Serialize, Deserialize, Clone, Default)]
struct Saved {
    #[serde(default)]
    pick: Vec<Option<usize>>,
    #[serde(default)]
    text: Vec<String>,
    #[serde(default)]
    order: Option<Vec<Vec<usize>>>,
    #[serde(default)]
    opts: Option<Vec<Vec<usize>>>,
}

fn load_data() -> Option<Data> {
    let win = web_sys::window()?;
    let val = js_sys::Reflect::get(&win, &JsValue::from_str("BK_EN11_DE_A")).ok()?;
    if val.is_undefined() || val.is_null() {
        return None;
    }
    serde_wasm_bindgen::from_value(val).ok()
}

fn storage() -> Option<web_sys::Storage> {
    web_sys::window()?.local_storage().ok()?
}

fn read_saved(n: usize) -> Saved {
    let mut s = Saved::default();
    if let Some(ls) = storage() {
        if let Ok(Some(txt)) = ls.get_item(STORE_KEY) {
            if let Ok(v) = js_sys::JSON::parse(&txt) {
                if let Ok(parsed) = serde_wasm_bindgen::from_value::<Saved>(v) {
                    s = parsed;
                }
            }
        }
    }
    s.pick.resize(n, None);
    s.pick.truncate(n);
    s.text.resize(n, String::new());
    s.text.truncate(n);
    s
}

fn persist(pick: &[Option<usize>], text: &[String], order: &[Vec<usize>], opts: &[Vec<usize>]) {
    let s = Saved {
        pick: pick.to_vec(),
        text: text.to_vec(),
        order: Some(order.to_vec()),
        opts: Some(opts.to_vec()),
    };
    if let Some(ls) = storage() {
        if let Ok(v) = serde_wasm_bindgen::to_value(&s) {
            if let Ok(j) = js_sys::JSON::stringify(&v) {
                let _ = ls.set_item(STORE_KEY, &String::from(j));
            }
        }
    }
}

fn shuffled(n: usize) -> Vec<usize> {
    let mut v: Vec<usize> = (0..n).collect();
    for i in (1..n).rev() {
        let j = (js_sys::Math::random() * (i + 1) as f64) as usize;
        v.swap(i, j);
    }
    v
}

fn sorted(v: &[usize]) -> Vec<usize> {
    let mut x = v.to_vec();
    x.sort_unstable();
    x
}

fn same_set(a: &[usize], b: &[usize]) -> bool {
    sorted(a) == sorted(b)
}

fn is_perm(a: &[usize], n: usize) -> bool {
    a.len() == n && sorted(a) == (0..n).collect::<Vec<usize>>()
}

fn fmt_point(n: f64) -> String {
    let mut s = format!("{:.2}", n);
    while s.ends_with('0') {
        s.pop();
    }
    if s.ends_with('.') {
        s.pop();
    }
    s.replace('.', ",")
}

fn part_label(d: &Data, p: usize) -> String {
    match d.parts.get(p) {
        Some(pt) => pt.meta.clone().unwrap_or_else(|| format!("Phần {}", pt.key)),
        None => String::new(),
    }
}

fn main() {
    leptos::mount::mount_to_body(App);
}

#[component]
fn App() -> AnyView {
    match load_data() {
        Some(d) => view! { <Quiz data=d /> }.into_any(),
        None => view! {
            <p class="qz-hint">"Không đọc được dữ liệu đề. Kiểm tra tệp de-a-questions.js."</p>
        }
        .into_any(),
    }
}

#[component]
fn Quiz(data: Data) -> impl IntoView {
    let n = data.questions.len();
    let base_parts: Vec<Vec<usize>> = {
        let mut v = vec![Vec::new(); data.parts.len().max(1)];
        for (i, q) in data.questions.iter().enumerate() {
            let p = q.part.min(v.len() - 1);
            v[p].push(i);
        }
        v
    };
    let saved = read_saved(n);

    let order_ok = match &saved.order {
        Some(o) => {
            o.len() == base_parts.len()
                && o.iter().zip(base_parts.iter()).all(|(a, b)| same_set(a, b))
        }
        None => false,
    };
    let order0 = if order_ok {
        saved.order.clone().unwrap_or_default()
    } else if data.shuffle {
        base_parts
            .iter()
            .map(|l| shuffled(l.len()).iter().map(|&j| l[j]).collect::<Vec<usize>>())
            .collect::<Vec<_>>()
    } else {
        base_parts.clone()
    };

    let opts0: Vec<Vec<usize>> = data
        .questions
        .iter()
        .enumerate()
        .map(|(i, q)| {
            let len = q.options.len();
            match saved.opts.as_ref().and_then(|o| o.get(i)) {
                Some(p) if is_perm(p, len) => p.clone(),
                _ if data.shuffle => shuffled(len),
                _ => (0..len).collect(),
            }
        })
        .collect();

    let order = RwSignal::new(order0);
    let opts = RwSignal::new(opts0);
    let pick = RwSignal::new(saved.pick);
    let text = RwSignal::new(saved.text);
    let reveal = RwSignal::new(vec![false; n]);
    let part = RwSignal::new(0usize);
    let pos = RwSignal::new(0usize);

    let save = move || persist(&pick.get(), &text.get(), &order.get(), &opts.get());
    save();

    let reshuffle = {
        let d = data.clone();
        move || {
            let keep = order.with(|o| {
                o.get(part.get_untracked())
                    .and_then(|l| l.get(pos.get_untracked()).copied())
            });
            order.update(|o| {
                for l in o.iter_mut() {
                    let roll = shuffled(l.len());
                    let old = l.clone();
                    for (i, &j) in roll.iter().enumerate() {
                        l[i] = old[j];
                    }
                }
            });
            opts.update(|all| {
                for (i, _q) in d.questions.iter().enumerate() {
                    if let Some(slot) = all.get_mut(i) {
                        let old = slot.clone();
                        let roll = shuffled(old.len());
                        for (k, &j) in roll.iter().enumerate() {
                            slot[k] = old[j];
                        }
                        pick.update(|p| {
                            if let Some(Some(sel)) = p.get_mut(i) {
                                if let Some(ni) = roll.iter().position(|&r| r == *sel) {
                                    *sel = ni;
                                }
                            }
                        });
                    }
                }
            });
            if let Some(c) = keep {
                if let Some((p, k)) = order.with(|o| {
                    o.iter()
                        .enumerate()
                        .find_map(|(p, l)| l.iter().position(|&x| x == c).map(|k| (p, k)))
                }) {
                    part.set(p);
                    pos.set(k);
                }
            }
            save();
        }
    };

    // Phím mũi tên trái/phải chuyển câu, không áp dụng khi đang gõ.
    {
        let d = data.clone();
        let cb = Closure::<dyn FnMut(web_sys::KeyboardEvent)>::new(move |ev: web_sys::KeyboardEvent| {
            let target = ev.target().and_then(|t| t.dyn_into::<web_sys::Element>().ok());
            if let Some(t) = target {
                let tag = t.tag_name().to_lowercase();
                if tag == "input" || tag == "textarea" || tag == "select" {
                    return;
                }
            }
            let go_next = {
                let p = part.get_untracked();
                let k = pos.get_untracked();
                let last_part = d.parts.len().saturating_sub(1);
                let len = order.with_untracked(|o| o.get(p).map(|l| l.len()).unwrap_or(0));
                !(p == last_part && k + 1 >= len)
            };
            let go_prev = {
                let p = part.get_untracked();
                let k = pos.get_untracked();
                !(p == 0 && k == 0)
            };
            if ev.key() == "ArrowRight" && go_next {
                let p = part.get_untracked();
                let k = pos.get_untracked();
                let len = order.with_untracked(|o| o.get(p).map(|l| l.len()).unwrap_or(0));
                if k + 1 < len {
                    pos.set(k + 1);
                } else {
                    part.set(p + 1);
                    pos.set(0);
                }
            } else if ev.key() == "ArrowLeft" && go_prev {
                let p = part.get_untracked();
                let k = pos.get_untracked();
                if k > 0 {
                    pos.set(k - 1);
                } else {
                    let prev_len = order.with_untracked(|o| o.get(p - 1).map(|l| l.len()).unwrap_or(0));
                    part.set(p - 1);
                    pos.set(prev_len.saturating_sub(1));
                }
            }
        });
        if let Some(w) = web_sys::window() {
            let _ = w.add_event_listener_with_callback("keydown", cb.as_ref().unchecked_ref());
        }
        cb.forget();
    }

    // ----- phần đầu trang (reactive) -----
    let parts_view = {
        let d = data.clone();
        move || {
            let cur = part.get();
            d.parts
                .iter()
                .enumerate()
                .map(|(k, p)| {
                    let cls = if k == cur { "qz-tab is-active" } else { "qz-tab" };
                    let sel = if k == cur { "true" } else { "false" };
                    let count = order.with(|o| o.get(k).map(|l| l.len()).unwrap_or(0));
                    view! {
                        <button
                            type="button"
                            role="tab"
                            class=cls
                            aria-selected=sel
                            aria-label=format!("{} · {} câu", p.full, count)
                            on:click=move |_| {
                                part.set(k);
                                pos.set(0);
                            }
                        >
                            {p.full.clone()}
                        </button>
                    }
                    .into_any()
                })
                .collect::<Vec<_>>()
        }
    };

    let stats = {
        let d = data.clone();
        move || {
            let picked = pick.get();
            let texts = text.get();
            let rev = reveal.get();
            let mut done = 0usize;
            let mut score = 0.0f64;
            for (i, q) in d.questions.iter().enumerate() {
                let is_done = if q.kind == "essay" {
                    !texts.get(i).map(|s| s.trim().is_empty()).unwrap_or(true)
                        || rev.get(i).copied().unwrap_or(false)
                } else {
                    picked.get(i).copied().flatten().is_some()
                };
                if is_done {
                    done += 1;
                }
                if q.kind == "mcq" {
                    if let (Some(Some(sel)), Some(Answer::Index(a))) =
                        (picked.get(i).copied(), q.answer.as_ref())
                    {
                        let ok = opts.with(|o| {
                            o.get(i)
                                .and_then(|p| p.get(sel).copied())
                                .map(|j| j as i64 == *a)
                                .unwrap_or(false)
                        });
                        if ok {
                            score += q.points;
                        }
                    }
                }
            }
            (done, score)
        }
    };

    let total_points: f64 = data.questions.iter().map(|q| q.points).sum();

    let stats_bar = stats.clone();
    let bar_view = move || {
        let (done, _) = stats_bar();
        let pct = if n > 0 { (done * 100) / n } else { 0 };
        view! {
            <div class="qz-bar" role="progressbar" aria-label="Tiến độ làm bài" aria-valuemin="0" aria-valuemax="100" aria-valuenow=pct.to_string()>
                <span style=format!("width:{}%", pct)></span>
            </div>
        }
    };

    let stats_meter = stats.clone();
    let data_meter = data.clone();
    let meter_view = move || {
        let (done, score) = stats_meter();
        let p = part.get();
        let k = pos.get();
        let len = order.with(|o| o.get(p).map(|l| l.len()).unwrap_or(0));
        view! {
            <div class="qz-meter">
                <span>{format!("Câu {}/{} · {}", k + 1, len, part_label(&data_meter, p))}</span>
                <span>{format!("Đã làm {}/{} · {}/{} điểm", done, n, fmt_point(score), fmt_point(total_points))}</span>
            </div>
        }
    };

    let data_chips = data.clone();
    let chips_view = {
        move || {
            let p = part.get();
            let cur = pos.get();
            let picked = pick.get();
            let texts = text.get();
            let rev = reveal.get();
            let list = order.with(|o| o.get(p).cloned().unwrap_or_default());
            list.iter()
                .enumerate()
                .map(|(k, &gi)| {
                    let q = &data_chips.questions[gi];
                    let done = if q.kind == "essay" {
                        !texts.get(gi).map(|s| s.trim().is_empty()).unwrap_or(true)
                            || rev.get(gi).copied().unwrap_or(false)
                    } else {
                        picked.get(gi).copied().flatten().is_some()
                    };
                    let mut cls = String::from("qz-chip");
                    if done {
                        cls.push_str(" is-done");
                    }
                    if k == cur {
                        cls.push_str(" is-current");
                    }
                    let label = if q.kind == "essay" {
                        format!("Câu {} (tự luận)", k + 1)
                    } else {
                        format!("Câu {}", k + 1)
                    };
                    view! {
                        <button
                            type="button"
                            class=cls
                            aria-label=label
                            aria-current=if k == cur { "true" } else { "false" }
                            on:click=move |_| pos.set(k)
                        >
                            {(k + 1).to_string()}
                        </button>
                    }
                    .into_any()
                })
                .collect::<Vec<_>>()
        }
    };

    // ----- thẻ câu hỏi -----
    let stage_view = {
        let d = data.clone();
        move || {
            let p = part.get();
            let k = pos.get();
            let i = order.with(|o| {
                o.get(p)
                    .and_then(|l| l.get(k).copied())
                    .unwrap_or(0)
            });
            let q = &d.questions[i];
            let kind = match q.kind.as_str() {
                "mcq" => "Trắc nghiệm",
                "tf" => "Đúng – Sai",
                "short" => "Trả lời ngắn",
                "essay" => "Tự luận",
                _ => "Câu hỏi",
            };
            let mut meta: Vec<AnyView> = vec![view! {
                <span class="qz-index" id="qz-heading">{format!("Câu {} · {}", k + 1, part_label(&d, p))}</span>
            }
            .into_any()];
            meta.push(view! { <span class="qz-kind">{kind}</span> }.into_any());
            if q.points > 0.0 {
                meta.push(
                    view! { <span class="qz-kind">{format!("{} điểm", fmt_point(q.points))}</span> }
                        .into_any(),
                );
            }

            let body: AnyView = if q.kind == "essay" {
                // Chỉ đọc ban đầu, không theo dõi tín hiệu để ô nhập không bị tạo lại khi đang gõ.
                let essay = text.with_untracked(|t| t.get(i).cloned().unwrap_or_default());
                let shown = reveal.with(|r| r.get(i).copied().unwrap_or(false));
                let has_answer = matches!(q.answer, Some(Answer::Text(_)));
                let ans_text = match q.answer.as_ref() {
                    Some(Answer::Text(s)) => s.clone(),
                    _ => String::new(),
                };
                let acts: AnyView = if has_answer {
                    view! {
                        <button
                            type="button"
                            class=if shown { "qz-btn" } else { "qz-btn qz-btn--primary" }
                            aria-expanded=if shown { "true" } else { "false" }
                            on:click=move |_| {
                                reveal.update(|r| {
                                    if let Some(v) = r.get_mut(i) {
                                        *v = !*v;
                                    }
                                });
                            }
                        >
                            {if shown { "Ẩn đáp án mẫu" } else { "Xem đáp án mẫu" }}
                        </button>
                    }
                    .into_any()
                } else {
                    ().into_any()
                };
                let answer_box: AnyView = if shown && has_answer {
                    view! {
                        <div class="qz-sol is-neutral">
                            <div class="qz-solhead"><span class="qz-badge neutral">"Đáp án mẫu"</span></div>
                            <p class="qz-body">{ans_text}</p>
                        </div>
                    }
                    .into_any()
                } else {
                    ().into_any()
                };
                view! {
                    <p class="qz-hint">"Câu tự luận không chấm điểm tự động. Viết bài vào ô dưới đây, rồi xem đáp án mẫu khi cần."</p>
                    <textarea
                        class="qz-area"
                        placeholder="Viết câu trả lời của bạn…"
                        aria-label="Bài làm tự luận"
                        prop:value=essay
                        on:input=move |ev| {
                            let v = event_target_value(&ev);
                            text.update(|t| {
                                if let Some(s) = t.get_mut(i) {
                                    *s = v;
                                }
                            });
                        }
                        on:blur=move |_| save()
                    ></textarea>
                    <div class="qz-acts">{acts}</div>
                    {answer_box}
                }
                .into_any()
            } else {
                let perm = opts.with(|o| o.get(i).cloned().unwrap_or_default());
                let display: Vec<String> = perm
                    .iter()
                    .map(|&j| q.options.get(j).cloned().unwrap_or_default())
                    .collect();
                let correct = match q.answer.as_ref() {
                    Some(Answer::Index(a)) => perm.iter().position(|&j| j as i64 == *a),
                    _ => None,
                };
                let picked = pick.with(|v| v.get(i).copied().flatten());
                let answered = picked.is_some();
                let opts_view: Vec<AnyView> = display
                    .iter()
                    .enumerate()
                    .map(|(dd, t)| {
                        let mut cls = String::from("qz-opt");
                        if answered {
                            if Some(dd) == correct {
                                cls.push_str(" is-right");
                            } else if Some(dd) == picked {
                                cls.push_str(" is-wrong");
                            }
                        }
                        let key = ((b'A' + dd as u8) as char).to_string();
                        view! {
                            <button
                                type="button"
                                class=cls
                                role="radio"
                                aria-checked=if picked == Some(dd) { "true" } else { "false" }
                                aria-disabled=if answered { "true" } else { "false" }
                                on:click=move |_| {
                                    let already = pick.with(|v| v.get(i).copied().flatten().is_some());
                                    if already {
                                        return;
                                    }
                                    pick.update(|v| {
                                        if let Some(s) = v.get_mut(i) {
                                            *s = Some(dd);
                                        }
                                    });
                                    save();
                                }
                            >
                                <span class="qz-key">{key}</span>
                                <span>{t.clone()}</span>
                            </button>
                        }
                        .into_any()
                    })
                    .collect();

                let after: AnyView = if answered {
                    let sel = picked.unwrap_or(0);
                    let right = Some(sel) == correct;
                    let c = correct.unwrap_or(0);
                    let ans_line = if right {
                        format!("Đáp án đúng: {}. {}", (b'A' + c as u8) as char, display.get(c).cloned().unwrap_or_default())
                    } else {
                        format!(
                            "Đáp án đúng: {}. {} — bạn chọn {}.",
                            (b'A' + c as u8) as char,
                            display.get(c).cloned().unwrap_or_default(),
                            (b'A' + sel as u8) as char
                        )
                    };
                    view! {
                        <div class=if right { "qz-sol is-ok" } else { "qz-sol is-bad" }>
                            <div class="qz-solhead">
                                <span class=if right { "qz-badge ok" } else { "qz-badge bad" }>
                                    {if right { "Chính xác" } else { "Chưa đúng" }}
                                </span>
                            </div>
                            <p class="qz-answer">{ans_line}</p>
                        </div>
                    }
                    .into_any()
                } else {
                    view! { <p class="qz-hint">"Chọn một phương án — hệ thống chấm ngay và hiện đáp án."</p> }
                        .into_any()
                };

                view! {
                    <div class="qz-opts" role="radiogroup" aria-label="Chọn một đáp án">
                        {opts_view}
                    </div>
                    {after}
                }
                .into_any()
            };

            view! {
                <section class="qz-card" aria-labelledby="qz-heading">
                    <div class="qz-meta">{meta}</div>
                    <p class="qz-text">{q.prompt.clone()}</p>
                    {q.passage.clone().map(|t| view! { <div class="qz-passage">{t}</div> })}
                    {body}
                </section>
            }
        }
    };

    let parts_len = data.parts.len();
    let nav_view = move || {
        let p = part.get();
        let k = pos.get();
        let len = order.with(|o| o.get(p).map(|l| l.len()).unwrap_or(0));
        let last_part = parts_len.saturating_sub(1);
        let prev_disabled = p == 0 && k == 0;
        let next_disabled = p == last_part && k + 1 >= len;
        view! {
            <nav class="qz-nav" aria-label="Điều hướng câu hỏi">
                <div class="qz-navin">
                    <button
                        type="button"
                        class="qz-navbtn"
                        disabled=prev_disabled
                        on:click=move |_| {
                            let p = part.get_untracked();
                            let k = pos.get_untracked();
                            if k > 0 {
                                pos.set(k - 1);
                            } else if p > 0 {
                                let prev_len = order.with_untracked(|o| {
                                    o.get(p - 1).map(|l| l.len()).unwrap_or(0)
                                });
                                part.set(p - 1);
                                pos.set(prev_len.saturating_sub(1));
                            }
                        }
                    >
                        <span aria-hidden="true">"←"</span>" Câu trước"
                    </button>
                    <span class="qz-count"><b>{(k + 1).to_string()}</b></span>
                    <button
                        type="button"
                        class="qz-navbtn qz-navbtn--next"
                        disabled=next_disabled
                        on:click=move |_| {
                            let p = part.get_untracked();
                            let k = pos.get_untracked();
                            let len = order.with_untracked(|o| {
                                o.get(p).map(|l| l.len()).unwrap_or(0)
                            });
                            if k + 1 < len {
                                pos.set(k + 1);
                            } else if p + 1 < parts_len {
                                part.set(p + 1);
                                pos.set(0);
                            }
                        }
                    >
                        "Câu sau "<span aria-hidden="true">"→"</span>
                    </button>
                </div>
            </nav>
        }
    };

    view! {
        <div class="qz-wrap">
            <header class="qz-top">
                <a class="qz-back" href="/ktck1/anh/indexanh.html">
                    <span aria-hidden="true">"←"</span>" Ba bài ôn tập"
                </a>
                <div class="qz-actions">
                    <span class="qz-crumb">"Tiếng Anh 11 · KTCK · CK1"</span>
                    <button
                        type="button"
                        class="qz-shuffle"
                        title="Xáo trộn lại thứ tự câu hỏi và phương án; câu trả lời đã làm được giữ nguyên"
                        on:click=move |_| reshuffle()
                    >
                        "Xáo trộn"
                    </button>
                </div>
            </header>

            <div class="qz-head">
                <p class="qz-lesson">"Đề luyện tập A"</p>
                <h1>{data.title.clone()}</h1>
                <p class="qz-lead">
                    "Ba phần Language, Reading và Writing. Mỗi lần hiện một câu; chọn đáp án là chấm ngay và hiện đáp án đúng. Câu viết lại có ô nhập và đáp án tham khảo. Không giới hạn thời gian."
                </p>
                <ul class="qz-facts">
                    <li>"Năm học 2026–2027"</li>
                    <li>"Language · Reading · Writing"</li>
                    <li>"Không có Listening"</li>
                </ul>
                <div class="qz-parts" role="tablist" aria-label="Ba phần của đề">{parts_view}</div>
                {bar_view}
                {meter_view}
                <div class="qz-chips" role="group" aria-label="Câu trong phần đang làm">{chips_view}</div>
            </div>

            <main class="qz-main">
                <div class="qz-stage">{stage_view}</div>
                <p class="qz-foot">
                    "Nguồn: tệp “De_luyen_tap_Tieng_Anh_11_A_co_dap_an.docx”. Câu hỏi và đáp án giữ nguyên theo tệp gốc. "
                    <a href="/ktck1/anh/indexanh.html">"Quay lại ba bài ôn tập"</a>
                    "."
                </p>
            </main>
        </div>
        {nav_view}
    }
}
