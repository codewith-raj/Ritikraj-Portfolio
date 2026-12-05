"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight, Award, BookOpen, Fingerprint } from "lucide-react";

const achievements = [
  {
    id: "german",
    label: "German utility model",
    category: "Intellectual property",
    title: "KAVACH",
    subtitle: "German Utility Model",
    role: "Co-owner",
    status: "Utility model",
    referenceLabel: "Utility model number",
    reference: "20 2026 104 141",
    description: "Co-owner of the German utility model for KAVACH, an AI-powered disaster simulation project.",
    detail: "The project turns advisory information into interactive simulations, combining real-time mapping with AI-driven citizen agents.",
    href: "https://drive.google.com/file/d/1CrhFjf3VMwOHzHA1yWqaYF76ImbBC_JE/view?usp=sharing",
    linkLabel: "View certificate",
    icon: Award,
  },
  {
    id: "journal",
    label: "Journal research",
    category: "Research",
    title: "VarTul",
    subtitle: "A Decentralized Social Media Platform for Secure Content Sharing and Reward Incentivization",
    role: "Co-author",
    status: "Submitted · Nov 2026",
    referenceLabel: "ComSIS manuscript",
    reference: "ComSIS-2026-1300",
    description: "Co-author of the VarTul research manuscript submitted to the ComSIS journal in November 2026.",
    detail: "The research explores decentralized social media, secure content sharing, and reward incentivization.",
    href: "/resume.pdf#page=1",
    linkLabel: "View résumé record",
    icon: BookOpen,
  },
  {
    id: "patent",
    label: "Patent application",
    category: "Innovation",
    title: "VARTUL",
    subtitle: "Watch-to-Earn Platform",
    role: "Inventor",
    status: "Application filed",
    referenceLabel: "Patent application number",
    reference: "202511103773",
    description: "Inventor on the patent application associated with VARTUL, a full-stack Solana application.",
    detail: "The platform includes a two-phase bot detection pipeline combining rule-based filtering with an ML classifier.",
    href: "/resume.pdf#page=1",
    linkLabel: "View résumé record",
    icon: Fingerprint,
  },
];

export function Achievements() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const achievement = achievements[selected];
  const Icon = achievement.icon;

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
        const TabIcon = item.icon;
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
