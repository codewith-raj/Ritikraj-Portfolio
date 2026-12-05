"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight, Award, BookOpen, Fingerprint } from "lucide-react";

import { achievements } from "@/data/content";

const icons = [Award, BookOpen, Fingerprint];

export function Achievements({initialId}:{initialId?:string}) {
  const [selected, setSelected] = useState(()=>Math.max(0,achievements.findIndex(a=>a.id===initialId)));
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const achievement = achievements[selected];
  const Icon = icons[selected];

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    const directions: Record<string, number> = {
      ArrowRight: (selected + 1) % achievements.length,
      ArrowLeft: (selected + achievements.length - 1) % achievements.length,
      Home: 0,
      End: achievements.length - 1,
    };
    const index = directions[event.key];
    if (index === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    setSelected(index);
    tabs.current[index]?.focus();
  }

  return <div className="achievement-exhibit">
    <div className="achievement-tabs" role="tablist" aria-label="Achievements">
      {achievements.map((item, index) => {
        const TabIcon = icons[index];
        return <button key={item.id} ref={el => { tabs.current[index] = el; }}
          type="button" role="tab" id={"achievement-tab-" + item.id}
          aria-controls={"achievement-panel-" + item.id} aria-selected={selected === index}
          tabIndex={selected === index ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={navigate}>
          <TabIcon size={20} aria-hidden="true"/>
          <span><small>{item.category}</small>{item.label}</span>
          <ArrowUpRight size={16} aria-hidden="true"/>
        </button>;
      })}
    </div>
    {achievements.map((item, index) => <div key={item.id}
      id={"achievement-panel-" + item.id} role="tabpanel" tabIndex={0}
      aria-labelledby={"achievement-tab-" + item.id} hidden={selected !== index}>
      {selected === index && <div className="achievement-detail">
        <div className="achievement-emblem" aria-hidden="true">
          <div className="emblem-orbit"/><div className="emblem-orbit inner"/>
          <div className="emblem-core"><Icon strokeWidth={1} size={62}/></div>
        </div>
        <div className="achievement-copy">
          <div className="achievement-meta"><span>{achievement.role}</span><span>{achievement.status}</span></div>
          <h3>{achievement.title}</h3>
          <p className="achievement-subtitle">{achievement.subtitle}</p>
          <p>{achievement.description}</p>
          <p>{achievement.detail}</p>
          <dl><div><dt>{achievement.referenceLabel}</dt><dd>{achievement.reference}</dd></div></dl>
          <a className="console-button" href={achievement.href} target="_blank" rel="noreferrer">
            {achievement.linkLabel}<ArrowUpRight size={15}/>
          </a>
        </div>
      </div>}
    </div>)}
  </div>;
}
