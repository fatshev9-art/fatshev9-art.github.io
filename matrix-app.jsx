function MatrixHeadline() {
  return (
    <section className="mx-hero">
      <div className="wrap mx-cover">
        <div className="mx-copy">
          <span className="eyebrow">Бесплатный замер</span>
          <h1 className="mx-h1">Всё для дома <span className="mark">в&nbsp;Новосибирске</span></h1>
          <p className="mx-hero-lead">Установим окна, двери и натяжные потолки. Сделаем кухню и другую мебель по вашим размерам.</p>
          <a href="#directions" className="btn btn-primary mx-see">Смотреть фото и цены <I.arrow style={{ width: 18, height: 18 }} /></a>
        </div>
        <img className="mx-photo" src="img/living-room.webp" alt="Светлая гостиная с эркерными окнами, серым диваном и деревянной стеновой панелью" width="1170" height="765" loading="eager" />
      </div>
    </section>
  );
}

const MX_DIR = Object.fromEntries(DIRECTIONS.map((d) => [d.key, d]));
const MX_TILES = [
  MX_DIR.okna,
  { ...MX_DIR.balkony, key: "loggii", title: "Лоджии", price: MX_DIR.balkony.loggiaPrice, icon: "loggia" },
  { ...MX_DIR.balkony, title: "Балконы" },
  MX_DIR.vitrazhi,
  { key: "kuhni", icon: "kitchen", title: "Кухни", price: "17 000 руб.", unit: "/м²", href: "/kuhni" },
  { key: "garderobnye", icon: "dressing", title: "Гардеробные", price: "12 000 руб.", unit: "/м²", href: "/mebel" },
  { key: "shkafy", icon: "wardrobe", title: "Шкафы-купе", price: "12 000 руб.", unit: "/м²", href: "/mebel" },
  MX_DIR.mebel,
  MX_DIR.dveri_vhod, MX_DIR.dveri_mk, MX_DIR.teplyy_pol, MX_DIR.potolki,
];

function MatrixGrid({ onLead }) {
  const [sel, setSel] = React.useState(null);
  const [columns, setColumns] = React.useState(4);
  const gridRef = React.useRef(null);
  const panelRef = React.useRef(null);
  const close = () => {
    const tile = gridRef.current.querySelector('[aria-expanded="true"]');
    setSel(null);
    if (tile) tile.focus();
  };
  React.useLayoutEffect(() => {
    const el = gridRef.current;
    const measure = () => setColumns(getComputedStyle(el).gridTemplateColumns.split(" ").length || 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  React.useLayoutEffect(() => {
    const el = panelRef.current;
    if (sel === null || !el || document.querySelector("dialog[open]")) return;
    el.focus({ preventScroll: true });
    const frame = window.requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      if (rect.top < 86 || rect.bottom > window.innerHeight - 76) {
        el.scrollIntoView({ block: "start", behavior: scrollMode() });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [sel, columns]);
  const dir = sel === null ? null : MX_TILES[sel];
  const group = dir && CATALOG[dir.key];
  const rowEnd = sel === null ? -1 : Math.min((Math.floor(sel / columns) + 1) * columns, MX_TILES.length) - 1;
  const panel = dir && (
    <div className="mx-panel" id="mx-panel" ref={panelRef} tabIndex={-1} role="region" aria-labelledby="mx-panel-title"
         onKeyDown={(e) => { if (e.key === "Escape" && !e.defaultPrevented && !e.target.closest("dialog")) close(); }}>
      <div className="mx-panel-head">
        <span className="mx-panel-ic" aria-hidden="true">{React.createElement(I[dir.icon])}</span>
        <div className="mx-panel-headtext">
          <h3 id="mx-panel-title">{dir.title}</h3>
          <p>{group.note}</p>
        </div>
        <button type="button" className="mx-panel-close" onClick={close} aria-label="Закрыть раздел">×</button>
      </div>
      <PhotoGallery key={dir.key} group={group} onLead={onLead} />
      <div className="mx-panel-foot">
        <span className="mx-panel-foot-note"><b>{dir.price}{dir.unit}</b>Замер бесплатно</span>
        <span className="mx-panel-foot-cta">
          <a className="btn btn-outline" href={dir.href + (dir.key === "loggii" || dir.key === "shkafy" || dir.key === "garderobnye" ? "#" + dir.key : "")}>Варианты и цены <I.arrow style={{ width: 15, height: 15 }} /></a>
          <button type="button" className="btn btn-primary" onClick={() => onLead(dir.title)}>Записаться на замер</button>
        </span>
      </div>
    </div>
  );

  return (
    <section className="section mx-sec" id="directions" aria-labelledby="mx-heading">
      <div className="wrap">
        <h2 id="mx-heading">Фото и цены</h2>
        <div className="mx-grid" ref={gridRef} role="group" aria-label="Направления">
          {MX_TILES.map((d, i) => {
            const active = sel === i;
            const group = CATALOG[d.key];
            const photo = group.items[group.cover || 0];
            return (
              <React.Fragment key={d.key}>
                <button type="button" className={"mx-tile" + (active ? " is-active" : "")}
                    onClick={() => setSel(active ? null : i)} aria-expanded={active}
                    aria-controls={active ? "mx-panel" : undefined}>
                  <span className={"mx-photo-tile" + (photo.contain ? " fit" : "")}>
                    <img src={photo.img} alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className="mx-tile-title">{d.title}</span>
                  <span className="mx-tile-price">{d.price}{d.unit}</span>
                  <span className="mx-tile-mark" aria-hidden="true">{active ? "−" : "+"}</span>
                </button>
                {rowEnd === i ? panel : null}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function PaymentMatrix({ onLead }) {
  const PAYS = [
    { icon: "doc",         t: "Кредит",    d: "Поможем оформить банковский кредит", lead: "Оплата: кредит" },
    { icon: "percent",     t: "Рассрочка", d: "Оплата частями, условия уточним", lead: "Оплата: рассрочка" },
    { icon: "wallet",      t: "Долями",    d: "Платите по мере выполнения этапов", lead: "Оплата: долями" },
    { icon: "checkCircle", t: "По ссылке", d: "Запросить ссылку на оплату по договору", lead: BILL_REQUEST },
  ];
  return (
    <section className="section mx-pay-sec" id="payment" data-screen-label="Условия оплаты">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Удобная оплата</span>
          <h2 className="h-sec" style={{ marginTop: 16 }}>Как оплатить заказ</h2>
          <p>Уточните условия кредита и рассрочки или запросите ссылку на оплату. Менеджер проверит, доступен ли выбранный способ для вашего заказа.</p>
        </div>
        <div className="mx-pay-row">
          {PAYS.map((p) => {
            const Ic = I[p.icon];
            return (
              <button type="button" className="mx-pay-card" key={p.t} onClick={() => onLead(p.lead)}>
                <span className="mx-pay-ic">{Ic ? <Ic /> : null}</span>
                <b>{p.t}</b>
                <small>{p.d}</small>
              </button>
            );
          })}
        </div>
        <div className="mx-pay-note"><I.checkCircle className="ic" /> Также можно заплатить наличными, картой или по счёту.</div>
      </div>
    </section>
  );
}

function MatrixApp() {
  const [calcOpen, setCalcOpen] = React.useState(false);


  const goLead = openLead;

  return (
    <div
      className="liora"
      data-character={(typeof window !== "undefined" && window.LIORA_THEME) || "warm"}
      style={{ "--r-sm": "10px", "--r-md": "16px", "--r-lg": "24px", "--r-xl": "32px" }}
    >
      <Header onLead={goLead} />
      <MatrixHeadline />
      <MatrixGrid onLead={goLead} />
      <Finishing onLead={goLead} />
      <PaymentMatrix onLead={goLead} />
      <Contracts />
      <Promos onLead={goLead} onCalc={() => setCalcOpen(true)} />
      <CalcEntry onCalc={() => setCalcOpen(true)} />
      <Numbers />
      <Why />
      <About onLead={goLead} />
      <Stages />
      <LeadForm />
      <Footer />
      <Calculator open={calcOpen} onClose={() => setCalcOpen(false)} />
      <MobileBar onLead={goLead} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<MatrixApp />);
