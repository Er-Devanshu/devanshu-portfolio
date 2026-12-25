import { useEffect, useRef, useState } from "react";
import { site, portraitSrcSet } from "../../lib/content";
import usePlay from "../../hooks/usePlay";
import EmailLink from "../ui/EmailLink";
import Icon from "../ui/Icon";
import SectionTitle from "../ui/SectionTitle";
import HelpArt from "./HelpArt";
import "./HelpArt.css";
import "./ProblemChat.css";

function DeskTile({ item, index, lit, onPick }) {
  const [t] = usePlay(lit);
  return (
    <button type="button" className="desk-tile" aria-pressed={lit} onClick={onPick}>
      <HelpArt index={index} t={t} />
      <span>{item.word}</span>
    </button>
  );
}

// Contact: a short chat. The visitor picks a problem, I answer, its tile on the desk lights up,
// and an email with every problem they picked is ready to send. Text: site.json → contact.chat and contact.help.items.
export default function ProblemChat({ chat, items }) {
  const [picks, setPicks] = useState([]); // in the order they were picked
  const [last, setLast] = useState(null);
  const [typing, setTyping] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const pick = (i) => {
    clearTimeout(timer.current);
    setPicks((p) => (p.includes(i) ? p : [...p, i]));
    setLast(i);
    setTyping(true);
    timer.current = setTimeout(() => setTyping(false), 800);
  };
  const reset = () => { clearTimeout(timer.current); setPicks([]); setLast(null); setTyping(false); };

  const said = picks.map((i) => `${items[i].problem}.`).join(" ");
  const left = items.map((_, i) => i).filter((i) => !picks.includes(i));
  const answer = last === null ? null : items[last];

  return (
    <section className="chat" aria-labelledby="chat-title">
      <div className="container chat-desk">
        <div className="chat-me">
          <SectionTitle id="chat-title" heading={chat.heading} />
          {site.contactPhoto && <img src={site.contactPhoto} srcSet={portraitSrcSet(site.contactPhoto, site.contactPhotoSmall)} sizes="(max-width: 899px) 80vw, 480px" alt="" width="1199" height="1312" loading="lazy" />}
        </div>

        <div className="chat-talk">
          <div className="chat-log" role="log" aria-label="Chat">
            <p className="chat-msg">{chat.greeting}</p>
            {answer && <p key={`q${last}`} className="chat-msg chat-msg--you">{answer.problem}</p>}
            {answer && typing && <p className="chat-msg chat-typing"><span className="visually-hidden">Devanshu is typing</span><i /><i /><i /></p>}
            {answer && !typing && (
              <div key={`a${last}`} className="chat-msg chat-answer">
                <h3>{answer.answer}</h3>
                <p>{answer.proof}</p>
              </div>
            )}
            {answer && !typing && <p key={`m${last}`} className="chat-msg chat-msg--late">{left.length ? chat.more : chat.all}</p>}
          </div>
          {left.length > 0 && (
            <div className="chat-options" data-first={!answer || undefined} role="group" aria-label="Problems to pick from">
              {left.map((i) => <button key={i} type="button" onClick={() => pick(i)}>{items[i].problem}</button>)}
            </div>
          )}
        </div>

        <div className="desk" role="group" aria-label="The desk: pick a tile">
          {items.map((item, i) => <DeskTile key={item.word} item={item} index={i} lit={picks.includes(i)} onPick={() => pick(i)} />)}
        </div>

        <div className="chat-send" data-ready={picks.length > 0 || undefined}>
          <p>{picks.length ? <><strong>Your note:</strong> {said}</> : chat.note}</p>
          {picks.length > 0 && <button type="button" className="chat-reset" onClick={reset}>Start again</button>}
          <EmailLink className="chat-go" subject={chat.subject} body={picks.length ? `Hi Devanshu,\n\n${said}\n\n` : undefined}><Icon name="mail" size={22} /><span>{chat.action}</span></EmailLink>
        </div>
        <p className="chat-next">{chat.next}</p>
      </div>
    </section>
  );
}
