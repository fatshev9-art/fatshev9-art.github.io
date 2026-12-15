
function Lightbox({ items, index, onClose, onNav, onPick, subject }) {
  const it = items[index];
  const ref = React.useRef(null);
  const touch = React.useRef(null);
  const change = (step) => onNav((index + step + items.length) % items.length);
  React.useLayoutEffect(() => {
    const el = ref.current;
    const original = document.body.style.overflow;
    const opener = document.activeElement;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = original;
      if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);
  const handleKey = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      change(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  const swipe = (e) => {
    const start = touch.current;
    touch.current = null;
    if (!start || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) change(dx < 0 ? 1 : -1);
  };
  return (
    <dialog className="lightbox" ref={ref} aria-label={subject || "Просмотр фотографий"}
        onCancel={(e) => { e.preventDefault(); onClose(); }} onKeyDown={handleKey}
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button type="button" className="lb-close" onClick={onClose} aria-label="Закрыть просмотр">×</button>
      <div className="lb-count">{index + 1} / {items.length}</div>
      <button type="button" className="lb-nav lb-prev" onClick={() => change(-1)} aria-label="Предыдущее фото">‹</button>
      <figure className="lb-figure" onTouchStart={(e) => {
          touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
        }} onTouchEnd={swipe} onTouchCancel={() => { touch.current = null; }}>
        <img key={it.img} src={it.img} alt={it.alt || it.title} className="lb-img" />
        <figcaption className="lb-cap" aria-live="polite" aria-atomic="true">
          <b>{it.title}</b>
          {it.desc && <span>{it.desc}</span>}
          {it.illustration && <span>Визуализация</span>}
        </figcaption>
      </figure>
      <button type="button" className="lb-nav lb-next" onClick={() => change(1)} aria-label="Следующее фото">›</button>
      {onPick && <button type="button" className="btn btn-primary lb-pick" onClick={() => onPick(it)}>Записаться на замер</button>}
    </dialog>
  );
}

function PhotoGallery({ group, onLead }) {
  const [active, setActive] = React.useState(null);
  const pick = (item) => {
    setActive(null);
    onLead(optionName(group.title, item.title));
  };
  return (
    <div className="mx-cats-wrap">
      <div className="mx-cats" data-count={group.items.length}>
        {group.items.map((item, i) => (
          <button type="button" className="mx-cat" key={item.img} aria-haspopup="dialog"
              aria-label={"Увеличить фото. " + item.title + (item.illustration ? ". Визуализация" : "")}
              onClick={() => setActive(i)}>
            <span className={"mx-cat-media" + (item.contain ? " fit" : "")}>
              <img src={item.img} loading="lazy" alt={item.alt || item.title} decoding="async" />
              <svg className="mx-zoom" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="10" cy="10" r="6.5" /><path d="M15 15l6 6M7 10h6M10 7v6" />
              </svg>
            </span>
            <span className="mx-cat-t">{item.title}</span>
            {item.illustration && <small className="mx-kind">Визуализация</small>}
          </button>
        ))}
      </div>
      {active !== null && <Lightbox subject={group.title} items={group.items} index={active}
          onClose={() => setActive(null)} onNav={setActive} onPick={onLead && pick} />}
    </div>
  );
}

function optionName(group, item) {
  return group + ", " + item[0].toLowerCase() + item.slice(1);
}
const BILL_REQUEST = "Ссылка на оплату по договору";
function scrollMode() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

function openLead(direction) {
  const section = document.getElementById("lead");
  if (!section) return;
  section.dispatchEvent(new CustomEvent("liora:request", { detail: typeof direction === "string" ? direction : "" }));
  window.requestAnimationFrame(() => {
    const form = section.querySelector(".lead-form");
    const target = window.innerWidth <= 860 && form ? form : section;
    const title = target.querySelector("h2, h3");
    if (title) title.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: scrollMode() });
  });
}

function Portfolio() {
  const [lb, setLb] = React.useState(null);
  return (
    <section className="section" id="portfolio" data-screen-label="Портфолио">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Наши работы</span>
          <h2 className="h-sec" style={{ marginTop: 16 }}>Сделано в Новосибирске</h2>
          <p>Фотографии наших объектов в Новосибирске. Нажмите на фото, чтобы посмотреть крупно.</p>
        </div>
        <div className="port-grid">
          {PORTFOLIO.map((p, i) => (
            <button type="button" className="port-card" key={p.title} onClick={() => setLb(i)} aria-label={"Посмотреть фото: " + p.title}>
              <div className="port-ph-wrap">
                <Ph label={"Фото объекта: " + p.title} icon={p.icon} img={p.img} style={{ height: 250 }} />
                <span className="port-zoom" aria-hidden="true"><I.camera style={{ width: 18, height: 18 }} /> Смотреть</span>
              </div>
              <div className="port-meta">
                <h4>{p.title}</h4>
                <p>{p.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
      {lb !== null && <Lightbox items={PORTFOLIO} index={lb} onClose={() => setLb(null)} onNav={setLb} />}
    </section>
  );
}

function LeadForm({ presetDirection }) {
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [what, setWhat] = React.useState(presetDirection || "");
  const [errs, setErrs] = React.useState({});
  const [sent, setSent] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [hp, setHp] = React.useState(""); // поле-ловушка для ботов, люди его не видят
  const okRef = React.useRef(null);

  const bill = what === BILL_REQUEST;
  const advice = /^Оплата|^Консультация/.test(what);
  React.useEffect(() => {
    if (presetDirection) setWhat(presetDirection);
  }, [presetDirection]);
  React.useEffect(() => {
    const el = document.getElementById("lead");
    const show = (e) => {
      if (busy) return;
      const selected = e.detail;
      const generic = !selected || selected === "Запись на замер";
      let topic = selected;
      if (generic) {
        const visible = (node) => {
          if (!node) return false;
          const { top, bottom } = node.getBoundingClientRect();
          const header = document.querySelector(".hdr")?.getBoundingClientRect().bottom || 0;
          return Math.min(bottom, window.innerHeight - 72) - Math.max(top, header) >= 80;
        };
        const gallery = document.querySelector(".mx-panel, .service-photos");
        const active = gallery?.querySelector("#mx-panel-title, .chip[aria-pressed=true]")?.textContent;
        const field = el.querySelector("#lf-what");
        const current = field?.value;
        topic = presetDirection || "";
        if (active && visible(gallery)) {
          topic = current?.startsWith(active + ", ") ? current : active;
        } else if (current && visible(el.querySelector(".lead-form")) &&
                   current !== BILL_REQUEST && !/^(Оплата|Консультация)/.test(current)) {
          topic = current;
        }
      }
      setWhat(topic);
      setErrs({});
      setSent(false);
      setFailed(false);
    };
    el.addEventListener("liora:request", show);
    return () => el.removeEventListener("liora:request", show);
  }, [presetDirection, busy]);
  React.useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (["directions", "payment", "lead", "calc", "catalog", "promo"].includes(hash)) {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ block: "start" });
    }
  }, []);
  React.useEffect(() => { if (sent && okRef.current) okRef.current.focus(); }, [sent]);

  const [invalidAttempt, setInvalidAttempt] = React.useState(0);
  React.useEffect(() => {
    const first = Object.keys(errs)[0];
    const input = first && document.getElementById("lf-" + first);
    if (input) {
      input.focus({ preventScroll: true });
      input.scrollIntoView({ block: "center", behavior: scrollMode() });
    }
  }, [invalidAttempt]);
  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = "Подскажите, как к вам обращаться";
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) e.phone = "Введите телефон полностью";
    if (!what) e.what = "Выберите тему заявки";
    setErrs(e);
    if (Object.keys(e).length) setInvalidAttempt((v) => v + 1);
    return Object.keys(e).length === 0;
  };

  const edit = (field, set, value) => {
    set(value);
    if (errs[field]) {
      const next = { ...errs };
      delete next[field];
      setErrs(next);
    }
  };
  const submit = (ev) => {
    ev.preventDefault();
    if (busy || !validate()) return;
    setBusy(true);
    setFailed(false);
    sendLead({ form: "lead", name: name.trim(), phone, what, hp }).then((ok) => {
      setBusy(false);
      if (ok) setSent(true); else setFailed(true);
    });
  };

  return (
    <section className="section--tight" id="lead" data-screen-label="Форма заявки на замер" style={{ paddingBottom: 84 }}>
      <div className="wrap">
        <div className="lead">
          <div className="lead-grid">
            <div className="lead-text">
              {bill ? (
                <>
                  <h2 tabIndex={-1}>Оплата по договору</h2>
                  <p>Если вы уже заключили договор, оставьте имя и телефон. Менеджер уточнит сумму заказа и подскажет, можно ли оплатить его по ссылке.</p>
                  <ul className="lead-perks">
                    <li><I.checkCircle className="ic" /> Сверьте сумму с договором</li>
                    <li><I.checkCircle className="ic" /> Не сообщайте данные карты и коды из СМС</li>
                  </ul>
                </>
              ) : (
                <>
                  <h2 tabIndex={-1}>{advice ? "Обсудите условия с менеджером" : "Запишитесь на бесплатный замер"}</h2>
                  <p>{advice ? "Оставьте телефон. Менеджер перезвонит, уточнит ваш вопрос и расскажет об условиях." : "Замерщик приедет в удобное время, посчитает точную смету и ответит на вопросы. Это бесплатно и ни к чему не обязывает."}</p>
                  <ul className="lead-perks">
                    <li><I.checkCircle className="ic" /> Свяжемся в рабочее время</li>
                    <li><I.checkCircle className="ic" /> Выезд в любой район Новосибирска</li>
                    <li><I.checkCircle className="ic" /> Зафиксируем цену в договоре</li>
                  </ul>
                </>
              )}
            </div>
            <div className="lead-form">
              {sent ? (
                <div className="lead-ok">
                  <div className="ico"><I.check style={{ width: 30, height: 30 }} /></div>
                  <h3 ref={okRef} tabIndex={-1}>{bill ? "Запрос отправлен" : "Заявка принята!"}</h3>
                  <p>{bill ? "Менеджер свяжется с вами и уточнит данные договора. Деньги не списаны." : advice ? "Менеджер перезвонит в рабочее время." : "Свяжемся с вами в рабочее время и договоримся о бесплатном замере."}</p>
                </div>
              ) : (
                <form onSubmit={submit} noValidate>
                  <h3 tabIndex={-1}>{bill ? "Запросить ссылку на оплату" : advice ? "Заказать звонок" : "Заявка на замер"}</h3>
                  <p className="sub">{bill ? "Укажите телефон из договора. Менеджер уточнит, доступна ли оплата по ссылке. На сайте деньги не списываются." : what && what.includes(", ") ? what : "Оставьте имя и телефон для связи"}</p>
                  <div className="field">
                    <label htmlFor="lf-name">Ваше имя</label>
                    <input id="lf-name" aria-invalid={!!errs.name} aria-describedby={errs.name ? "lf-name-err" : undefined} className={errs.name ? "err" : ""} type="text" autoComplete="name" placeholder="Например, Елена"
                      value={name} onChange={(e) => edit("name", setName, e.target.value)} />
                    {errs.name ? <div id="lf-name-err" className="msg" role="alert">{errs.name}</div> : null}
                  </div>
                  <div className="field">
                    <label htmlFor="lf-phone">Телефон</label>
                    <input id="lf-phone" aria-invalid={!!errs.phone} aria-describedby={errs.phone ? "lf-phone-err" : undefined} className={errs.phone ? "err" : ""} type="tel" autoComplete="tel" inputMode="tel" placeholder="+7 (___) ___-__-__"
                      value={phone} onChange={(e) => edit("phone", setPhone, e.target.value)} />
                    {errs.phone ? <div id="lf-phone-err" className="msg" role="alert">{errs.phone}</div> : null}
                  </div>
                  <div className="field">
                    <label htmlFor="lf-what">Тема заявки</label>
                    <select id="lf-what" aria-invalid={!!errs.what} aria-describedby={errs.what ? "lf-what-err" : undefined} className={errs.what ? "err" : ""} value={what} disabled={busy} onChange={(e) => edit("what", setWhat, e.target.value)}>
                      <option value="">Выберите тему заявки</option>
                      {what && !DIRECTIONS.some((d) => d.title === what) &&
                        !["Несколько видов работ", "Пока не знаю", BILL_REQUEST].includes(what) &&
                        <option value={what}>{what}</option>}
                      {DIRECTIONS.map((d) => <option key={d.title} value={d.title}>{d.title}</option>)}
                      <option value={BILL_REQUEST}>{BILL_REQUEST}</option>
                      <option value="Несколько видов работ">Несколько видов работ</option>
                      <option value="Пока не знаю">Пока не знаю, нужна консультация</option>
                    </select>
                    {errs.what ? <div id="lf-what-err" className="msg" role="alert">{errs.what}</div> : null}
                  </div>
                  <div className="hp-field" aria-hidden="true">
                    <label htmlFor="lf-hp">Не заполняйте это поле</label>
                    <input id="lf-hp" type="text" name="hp_check" tabIndex={-1} autoComplete="off"
                      value={hp} onChange={(e) => setHp(e.target.value)} />
                  </div>
                  <button className="btn btn-primary btn-lg btn-block" type="submit" aria-disabled={busy} aria-busy={busy}>
                    {busy ? "Отправляем…" : bill ? "Запросить ссылку" : advice ? "Заказать звонок" : "Записаться на замер"}
                  </button>
                  {failed ? (
                    <p className="lead-fail" role="alert">
                      Заявка не отправилась. Попробуйте ещё раз или позвоните нам: <a href={PHONE_HREF}>{PHONE}</a>
                    </p>
                  ) : null}
                  <p className="consent">Нажимая кнопку, вы соглашаетесь с <a href="/policy">политикой обработки персональных данных</a>.</p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MockNote({ children }) {
  const [hidden, setHidden] = React.useState(false);
  if (hidden) return null;
  return (
    <div className="mock-note" role="note">
      <span>{children}</span>
      <button type="button" className="mock-note-close" onClick={() => setHidden(true)} aria-label="Скрыть напоминание о макете">×</button>
    </div>
  );
}

function Footer() {
  const home = (typeof window !== "undefined" && window.location.pathname !== "/") ? "/" : "";
  return (
    <footer className="ftr" data-screen-label="Подвал">
      <div className="wrap">
        <div className="ftr-grid">
          <div>
            <Logo footer />
            <p className="ftr-about">Всё для дома в Новосибирске: окна, балконы, витражи, двери, потолки и мебель на заказ. Проверенные профессионалы, отдельный договор и гарантия на каждый вид работ.</p>
          </div>
          <div>
            <h5>Направления</h5>
            <ul>
              {DIRECTIONS.slice(0, 4).map((d) => <li key={d.title}><a href={home + "#directions"}>{d.title}</a></li>)}
            </ul>
          </div>
          <div>
            <h5>&nbsp;</h5>
            <ul>
              {DIRECTIONS.slice(4).map((d) => <li key={d.title}><a href={home + "#directions"}>{d.title}</a></li>)}
            </ul>
          </div>
          <div className="ftr-contact">
            <h5>Связаться</h5>
            <b><a href={PHONE_HREF} className="ftr-phone">{PHONE}</a></b>
            <div className="small"><a href={EMAIL_HREF}>{EMAIL}</a></div>
            <div className="small">{ADDRESS}</div>
            <div className="small">Новосибирск и область. Можно позвонить или оставить заявку</div>
            <ul>
              <li><a href={home + "#promo"}>Условия работы</a></li>
              <li><a href="/o-nas">О компании</a></li>
              <li><a href="/policy">Обработка персональных данных</a></li>
              <li><a href="/soglashenie">Пользовательское соглашение</a></li>
            </ul>
            <a className="btn btn-primary ftr-cta" href="#lead" onClick={(e) => { e.preventDefault(); openLead(); }}>Заказать бесплатный замер</a>
          </div>
        </div>
        <div className="ftr-pays" aria-label="Способы оплаты">
          <span className="pay-note">Оплата наличными, картой или по счёту.</span>
          <button type="button" className="ftr-bill" onClick={() => openLead(BILL_REQUEST)}>Запросить ссылку на оплату по договору</button>
        </div>
        <div className="ftr-bottom">
          <span>© 2004-2026 ЛИОРА. Всё для дома в Новосибирске</span>
          <span>ИП Полежаева Светлана Васильевна, ИНН 543307714803, ОГРНИП 325547600194517. <a href="/policy">Политика обработки данных</a></span>
        </div>
        <div className="ftr-disclaimer">Информация на сайте носит справочный характер и не является публичной офертой.</div>
      </div>
    </footer>
  );
}

function MobileBar({ onLead }) {
  return (
    <div className="mobile-bar">
      <a className="mbar-btn mbar-call" href={PHONE_HREF}><I.phone /> Позвонить</a>
      <button type="button" className="mbar-btn mbar-zamer" onClick={() => onLead("Запись на замер")}>Записаться на замер</button>
    </div>
  );
}

Object.assign(window, { optionName, Lightbox, PhotoGallery, openLead, scrollMode, BILL_REQUEST, Portfolio, LeadForm, Footer, MobileBar, MockNote });
