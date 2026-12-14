
function TempNote({ children }) {
  return <span className="temp-note">{children || "данные примерные, заменим на ваши"}</span>;
}

function Breadcrumbs({ d }) {
  return (
    <nav className="crumbs" aria-label="Хлебные крошки">
      <ol>
        <li><a href="/">Главная</a></li>
        <li className="sep" aria-hidden="true">›</li>
        {d.parent ? (
          <React.Fragment>
            <li><a href={d.parent.href}>{d.parent.crumb || d.parent.name}</a></li>
            <li className="sep" aria-hidden="true">›</li>
          </React.Fragment>
        ) : (
          <React.Fragment>
            <li><a href="/#directions">Направления</a></li>
            <li className="sep" aria-hidden="true">›</li>
          </React.Fragment>
        )}
        <li aria-current="page">{d.crumb}</li>
      </ol>
    </nav>
  );
}

function DirHero({ d, onLead }) {
  return (
    <section className="dhero" data-screen-label="Hero направления">
      <div className="wrap">
        <Breadcrumbs d={d} />
        <div className="dhero-inner">
        <div>
          <span className="eyebrow">{d.crumb}, Новосибирск</span>
          <h1 style={{ marginTop: 18 }}>{d.h1}</h1>
          <p className="dhero-lead">{d.lead}</p>
          {d.splitPrices ? (
            <div className="dhero-pair">
              {d.priceTable.map((row) => <span key={row.svc}>{row.svc} <b>{row.price}</b></span>)}
            </div>
          ) : (
            <div className="dhero-price">
              <span className="val">{d.priceFrom}</span>
              <span className="with">{d.priceWith}</span>
            </div>
          )}
          <ul className="dhero-bullets">
            {d.bullets.map((b) => <li key={b}><I.checkCircle className="ic" /> {b}</li>)}
          </ul>
          <div className="dhero-cta">
            <button className="btn btn-primary btn-lg" onClick={() => onLead()}>Бесплатный замер</button>
          </div>
        </div>
        <div className={"dhero-art" + (d.heroContain ? " show-product" : "")}>
          <div className="hero-card">
            <Ph label={d.heroPhoto} icon="camera" img={d.heroImg} eager style={{ height: 380 }} />
          </div>
          <div className="hero-badge b1">
            {d.splitPrices ? (
              <div className="dir-pair">
                {d.priceTable.map((row) => <span key={row.svc}>{row.svc} <b>{row.price}</b></span>)}
              </div>
            ) : (
              <div>
                <div className="big">{d.priceFrom}</div>
                <small>{d.priceWith}</small>
              </div>
            )}
          </div>
          <div className="hero-badge b2">
            <div>
              <div className="big">{d.heroBadge ? d.heroBadge.big : "за 1 день"}</div>
              <small>{d.heroBadge ? d.heroBadge.small : "установка проверенными мастерами"}</small>
            </div>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}

function ServicePhotos({ onLead }) {
  const key = window.LIORA_DIRECTION || "okna";
  const groups = key === "mebel" ? ["mebel", "shkafy", "garderobnye"]
    : key === "balkony" ? ["balkony", "loggii"] : [key];
  const anchor = () => window.location.hash.slice(1);
  const [selected, setSelected] = React.useState(() => groups.includes(anchor()) ? anchor() : key);
  const section = React.useRef(null);
  React.useEffect(() => {
    const follow = () => {
      if (groups.includes(anchor())) {
        setSelected(anchor());
        section.current.scrollIntoView({ block: "start" });
      }
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [key]);
  const group = CATALOG[selected];
  return (
    <div className="service-photos" ref={section}>
      {groups.length > 1 &&
        <div className="chips" role="group" aria-label="Выберите раздел с фотографиями">
          {groups.map((id) => (
            <button key={id} id={id} type="button" className={"chip" + (id === selected ? " on" : "")}
                aria-pressed={id === selected} onClick={() => {
                  setSelected(id);
                  history.replaceState(null, "", "#" + id);
                }}>{CATALOG[id].title}</button>
          ))}
        </div>}
      <p className="photo-note">{group.note}</p>
      <PhotoGallery key={selected} group={group} onLead={onLead} />
    </div>
  );
}

function SubcatListing({ d, onLead }) {
  const [activeChip, setActiveChip] = React.useState(0);
  const [zoom, setZoom] = React.useState(null);
  const visible = d.cats.filter((c) => {
    if (!activeChip || !d.chips) return true;
    const chip = d.chips[activeChip];
    if (chip === "Хит продаж") return c.badge === "hit";
    if (chip === "Для балкона") return /на балкон|Алюминиевые окна/.test(c.title);
    if (chip === "Тёплые") return /Тёплые окна|Окна в квартиру/.test(c.title);
    if (chip === "Классика") return c.title.startsWith("Классические");
    return c.title.toLowerCase().includes(chip.toLowerCase());
  });
  const photos = visible.filter((c) => c.img);

  return (
    <section className="section" id="catalog" data-screen-label="Подкатегории направления">
      <div className="wrap">
        <div className="sec-head" style={{ marginBottom: 24 }}>
          <span className="eyebrow">Каталог</span>
          <h2 className="h-sec" style={{ marginTop: 16 }}>{d.subTitle}</h2>
          <p>{d.subLead}</p>
        </div>

        <ServicePhotos onLead={onLead} />
        <div className="listing-bar">
          {d.chips ? (
            <div className="chips" role="group" aria-label="Быстрые фильтры">
              {d.chips.map((c, i) => (
                <button type="button" aria-pressed={i === activeChip} key={c} className={"chip" + (i === activeChip ? " on" : "")} onClick={() => setActiveChip(i)}>{c}</button>
              ))}
            </div>
          ) : <div className="chips" />}
        </div>

        <div className="cat-grid">
          {visible.map((c) => (
            <div className={"cat-card" + (c.img ? "" : " cat-text-only")} key={c.title}>
              <div className="cat-badges">
                {c.badge === "hit" && <span className="cat-badge hit">Хит</span>}
                {c.badge === "new" && <span className="cat-badge new">Новинка</span>}
              </div>
              {c.img && <button type="button" className={"cat-open" + (d.heroContain ? " fit" : "")} aria-label={"Увеличить фото. " + c.title}
                  aria-haspopup="dialog" onClick={() => setZoom(photos.indexOf(c))}>
                <Ph label={c.title} icon={c.icon} img={c.img} style={{ height: 150 }} />
              </button>}
              <div className="cat-body">
                <h3>{c.title}</h3>
                <p className="desc">{c.desc}</p>
                <div className="cat-avail-row"><span className="avail">{c.avail}</span></div>
              </div>
              {c.href ? (
                <a className="btn btn-outline" href={c.href}>Подробнее</a>
              ) : (
                <button className="btn btn-outline" onClick={() => onLead(optionName(d.crumb, c.title))}>Заказать расчёт</button>
              )}
            </div>
          ))}
        </div>

        {zoom !== null && <Lightbox items={photos} subject={d.crumb} index={zoom} onClose={() => setZoom(null)}
          onNav={setZoom} onPick={(it) => { setZoom(null); onLead(optionName(d.crumb, it.title)); }} />}

        <div style={{ marginTop: 48 }}>
          <h3 style={{ fontSize: 24 }}>Линейки от эконома до премиума</h3>
          <div className="tiers">
            {d.tiers.map((t) => (
              <div className={"tier" + (t.featured ? " featured" : "")} key={t.name}>
                {t.featured && <span className="pop">Чаще выбирают</span>}
                <h4>{t.name}</h4>
                <ul>
                  {t.items.map((it) => <li key={it}><I.check className="ic" /> {it}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CtaStrip({ onCalc }) {
  return (
    <section className="section--tight" data-screen-label="CTA-врезка">
      <div className="wrap">
        <div className="cta-strip">
          <h3>
            Не нашли нужный вариант?
            <p>Назовём цену по вашим размерам: за пару минут в калькуляторе или после бесплатного замера.</p>
          </h3>
          <div className="cta-strip-act">
            <button className="btn btn-accent btn-lg" onClick={onCalc}>
              <I.calc style={{ width: 20, height: 20 }} /> Рассчитать стоимость
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function PriceComposition({ d }) {
  const hasDetail = d.priceTable.some((r) => r.detail);
  return (
    <section className="section" id="prices" data-screen-label="Цены и состав услуги">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Цены и состав</span>
          <h2 className="h-sec" style={{ marginTop: 16 }}>{d.priceTableTitle}</h2>
          <p>{d.splitPrices ? "В таблице указаны цены на остекление. Стоимость отделки рассчитаем отдельно после замера." : "В таблице указана цена за единицу. Ниже перечислены работы, которые входят в установку."}</p>
        </div>

        <div className="price-wrap">
          <div className="price-table-scroll">
            <table className="price-table">
              <thead>
                <tr><th>Вид работ</th>{hasDetail ? <th>Что включено</th> : null}<th>Цена</th></tr>
              </thead>
              <tbody>
                {d.priceTable.map((r) => (
                  <tr key={r.svc}>
                    <td>{r.svc}</td>
                    {hasDetail ? <td style={{ color: "var(--muted)" }}>{r.detail}</td> : null}
                    <td><span className="p">{r.price}</span> <span className="unit">{r.unit}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="includes">
            <h4>Что входит в стандартную установку</h4>
            <ul>
              {d.includes.map((x) => <li key={x}><I.check className="ic" /> {x}</li>)}
            </ul>
            <p className="foot-note">{d.includesNote}</p>
          </div>
        </div>

        <div className="min-order"><I.doc className="ic" /> {d.minOrder ? d.minOrder + " " : ""}Точную смету бесплатно составит замерщик.</div>
      </div>
    </section>
  );
}

function ReadySolutions({ d, onLead }) {
  return (
    <section className="section" style={{ paddingTop: 0 }} id="ready" data-screen-label="Готовые решения">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Готовые решения</span>
          <h2 className="h-sec" style={{ marginTop: 16 }}>Пакеты с фиксированной ценой</h2>
          <p>Понятная цена «под ключ» на типовые квартиры: чтобы вы заранее знали бюджет.</p>
        </div>
        <div className="ready-grid">
          {d.ready.map((r) => (
            <div className="ready-card" key={r.title}>
              <Ph label={r.title} icon={r.icon} img={r.img} style={{ height: 160 }} />
              <div className="ready-body">
                <h4>{r.title}</h4>
                <p className="spec">{r.spec}</p>
                <div className="ready-price">
                  <span className="from">от</span>
                  <span className="val">{r.from}</span>
                </div>
                <button className="btn btn-primary btn-block" onClick={() => onLead(optionName(d.crumb, r.title))}>Заказать пакет</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

Object.assign(window, { TempNote, Breadcrumbs, DirHero, SubcatListing, CtaStrip, PriceComposition, ReadySolutions });
