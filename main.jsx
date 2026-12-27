import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig, motion, useReducedMotion, useScroll } from "motion/react";
import {
  ArrowDown, ArrowUp, BookOpen, BriefcaseBusiness,
  CalendarDays, Check, ChevronRight, ClipboardCheck, FilePenLine,
  FileText, List, Paperclip, Printer, Scale,
  Search, UsersRound, X
} from "lucide-react";
import chapters from "./chapters.json";
import logo from "./skazka-logo.svg";
import "./style.css";

const icons = [ClipboardCheck, FileText, FilePenLine, Scale, UsersRound, CalendarDays, BriefcaseBusiness];
const ease = [0.22, 1, 0.36, 1];
const normalize = text => text.toLowerCase().replaceAll("ё", "е");
const entries = chapters.map(chapter => ({
  chapter,
  lines: [
    chapter.title, chapter.label, chapter.intro,
    ...chapter.groups.flatMap(group => [group.title, ...group.items]),
    ...chapter.steps.flatMap(step => [step.title, step.body]),
    ...chapter.notes, chapter.law
  ]
}));

function SearchGuide() {
  const dialog = useRef(null);
  const input = useRef(null);
  const [query, setQuery] = useState("");
  const word = normalize(query.trim());

  function open() {
    setQuery("");
    dialog.current.showModal();
    input.current.focus();
  }

  useEffect(() => {
    function shortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.code === "KeyK") {
        event.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  const matches = entries.flatMap(({ chapter, lines }) => {
    const hit = lines.find(line => normalize(line).includes(word));
    if (!hit) return [];
    const position = normalize(hit).indexOf(word);
    return (
      <a key={chapter.id} href={"#" + chapter.id} onClick={() => dialog.current.close()}>
        <div>
          <strong>{chapter.title}</strong>
          {word && hit !== chapter.title && hit !== chapter.label &&
            <p>{hit.slice(0, position)}<mark>{hit.slice(position, position + word.length)}</mark>{hit.slice(position + word.length)}</p>}
        </div>
        <ChevronRight size={18}/>
      </a>
    );
  });

  return <>
    <button className="search-button" onClick={open} aria-label="Поиск по конспекту" aria-keyshortcuts="Control+k Meta+k">
      <Search size={19}/><span>Поиск</span><kbd>Ctrl K</kbd>
    </button>
    <dialog ref={dialog} aria-label="Поиск по конспекту" onClick={event => {
      if (event.target === dialog.current) dialog.current.close();
    }}>
      <div className="dialog-body">
        <div className="input-row">
          <Search size={21}/>
          <input type="search" ref={input} value={query} onChange={e => setQuery(e.target.value)}
            aria-label="Найти в конспекте" placeholder="Поиск по конспекту" />
          <button onClick={() => dialog.current.close()} aria-label="Закрыть поиск"><X size={20}/></button>
        </div>
        <div className="matches">
          {matches.length ? matches : <p role="status">Совпадений нет. Попробуйте другое слово.</p>}
        </div>
      </div>
    </dialog>
  </>;
}

function Header() {
  const { scrollYProgress } = useScroll();
  return <header>
    <div className="wrap bar">
      <a className="brand" href="#top" aria-label="Сказка. Кадровое делопроизводство, в начало">
        <img className="logo" src={logo} alt="Сказка" width="151" height="40"/>
        <span>КДП</span>
      </a>
      <a href="#contents" className="menu-link" aria-label="Содержание"><List size={19}/><span>Содержание</span></a>
      <SearchGuide/>
      <button className="print-button" onClick={() => window.print()} aria-label="Распечатать конспект">
        <Printer size={18}/><span>Печать</span>
      </button>
    </div>
    <motion.div className="progress" style={{ scaleX: scrollYProgress }}/>
  </header>;
}

function Folder() {
  const reduced = useReducedMotion();
  return <motion.div className="art" aria-hidden="true"
    initial={reduced ? false : { y: 28, opacity: 0, rotate: 4 }}
    animate={{ y: 0, opacity: 1, rotate: 0 }}
    transition={{ duration: 0.7, ease }}
    whileHover={reduced ? undefined : "lift"}>
    <div className="back"/>
    <motion.div className="spare paper" variants={{ lift: { y: -10, rotate: -4 } }}/>
    <motion.div className="paper front" initial={reduced ? false : { y: 40 }}
      animate={{ y: 0 }} variants={{ lift: { y: -18 } }} transition={{ duration: 0.5, ease }}>
      <div className="paper-top"><FileText size={22}/><div/></div>
      <div className="paper-title">Трудовой договор</div>
      <div className="paper-lines"/>
      <div className="stamp"><Check strokeWidth={3}/></div>
      <Paperclip className="clip" strokeWidth={1.45}/>
    </motion.div>
    <div className="folder"><div className="tab"/><div className="label">КДП</div><div className="grooves"/></div>
  </motion.div>;
}

function Cover() {
  const reduced = useReducedMotion();
  return <section className="wrap cover" aria-labelledby="title">
    <motion.div className="intro" initial={reduced ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.48, ease }}>
      <div className="caption"><BookOpen size={19}/>Практический конспект <span/> Темы 6–10</div>
      <h1 id="title">Кадровое <br/>делопроизводство</h1>
      <p>От испытательного срока и трудового договора до оформления отпусков и командировок.</p>
      <motion.a className="primary" href="#probation" whileTap={{ scale: 0.97 }}>
        Читать конспект <ArrowDown size={20}/>
      </motion.a>
    </motion.div>
    <Folder/>
  </section>;
}

function Contents() {
  const [active, setActive] = useState(chapters[0].id);
  useEffect(() => {
    const elements = chapters.map(({ id }) => document.getElementById(id));
    function update() {
      const last = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
      const current = elements.filter(node => node.getBoundingClientRect().top <= innerHeight * 0.32).at(-1);
      setActive(last ? elements.at(-1).id : (current || elements[0]).id);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return <nav id="contents" aria-label="Содержание">
    <h2>Содержание</h2>
    {chapters.map(({ id, label }, index) => {
      const Icon = icons[index];
      return <a key={id} href={"#" + id} aria-current={id === active ? "location" : undefined}>
        {id === active && <motion.span className="selection" layoutId="selection" transition={{ duration: 0.24, ease }}/>}
        <Icon size={19} strokeWidth={1.8}/>{label}
      </a>;
    })}
  </nav>;
}

function Chapter({ chapter }) {
  const { id, topic, title, intro, groups, steps, notes, law } = chapter;
  const compare = id === "civil" || id === "part-time";
  return <article id={id} tabIndex={-1}>
    <div className="topic">{topic}</div>
    <h2>{title}</h2>
    <p className="intro-text">{intro}</p>
    {steps.length > 0 && <>
      <h3>Как изменить условия по статье 74 Трудового кодекса</h3>
      <ol>{steps.map(step => <li key={step.title}><strong>{step.title}</strong><p>{step.body}</p></li>)}</ol>
    </>}
    <div className={compare ? "compare" : ""}>
      {groups.map(group => <section key={group.title}>
        <h3>{group.title}</h3>
        <ul>{group.items.map(line => <li key={line}>{line}</li>)}</ul>
      </section>)}
    </div>
    {notes.length > 0 && <aside>{notes.map(note => {
      const label = note.match(/^.{1,45}?\. /)?.[0] || "";
      return <p key={note}><strong>{label}</strong>{note.slice(label.length)}</p>;
    })}</aside>}
    <p className="law"><Scale size={17}/>{law}</p>
  </article>;
}

function App() {
  useEffect(() => {
    const target = document.getElementById(location.hash.slice(1));
    if (target) document.fonts.ready.then(() => target.scrollIntoView({ behavior: "instant" }));
  }, []);
  return <MotionConfig reducedMotion="user">
    <Header/>
    <main>
      <Cover/>
      <div className="wrap layout">
        <Contents/>
        <div>{chapters.map(chapter => <Chapter key={chapter.id} chapter={chapter}/>)}</div>
      </div>
    </main>
    <footer><div className="wrap">
      <span>Кадровое делопроизводство · Темы 6–10</span>
      <a href="#top">Наверх <ArrowUp size={18}/></a>
    </div></footer>
  </MotionConfig>;
}

createRoot(document.getElementById("root")).render(<App/>);
