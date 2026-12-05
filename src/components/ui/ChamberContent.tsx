import {
  ArrowDownToLine,
  ArrowUpRight,
  ChevronDown,
  Radio,
} from "lucide-react";
import {
  achievements,
  certifications,
  experiences,
  internships,
  profile,
  projects,
  skillCategories,
  stats,
} from "@/data/content";
import { skillAnchor } from "@/data/directory";
import { ProjectArchive } from "@/components/ProjectArchive";
import { Achievements } from "@/components/Achievements";

import { ProjectArtwork } from "./ProjectArtwork";
import { ProjectRecord } from "./ProjectRecord";

function Crew({ training, record }: { training: boolean; record: string }) {
  const records = training ? internships : experiences;
  return (
    <div className="records">
      {records.map((r, i) => (
        <details
          key={r.id}
          id={(training ? "internship/" : "experience/") + r.id}
          open={record ? record === r.id : i === 0}
          name={training ? "pods" : "operations"}
        >
          <summary>
            <span>
              <small>{r.period}</small>
              <strong>{r.company}</strong>
            </span>
            <ChevronDown size={15} />
          </summary>
          <div className="record-body">
            <h3>{r.role}</h3>
            {"location" in r && <small>{String(r.location)}</small>}
            <p>{r.description}</p>
            <ul className="tags">
              {r.skills.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </details>
      ))}
    </div>
  );
}

export function ChamberContent({
  index,
  classic = false,
  record = "",
  chooseProject,
  arrived,
  contact,
}: {
  index: number;
  classic?: boolean;
  record?: string;
  chooseProject: (id: string, replace?: boolean) => void;
  arrived: boolean;
  contact: () => void;
}) {
  switch (index) {
    case 1:
      return (
        <>
          <p className="lead">{profile.bio}</p>
          <p>{profile.subtitle}</p>
          <div className="education">
            <strong>{profile.university}</strong>
            <p>{profile.degree}</p>
            <small>{profile.focus}</small>
          </div>
          <h3 className="group-title">Mission stats</h3>
          <dl className="gauges">
            {stats.map((s, i) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>
                  {s.value}
                  {s.suffix}
                </dd>
                <span
                  className="gauge"
                  aria-hidden="true"
                  style={{ width: [86, 49, 73, 100][i] + "%" }}
                />
                <small>{s.description}</small>
              </div>
            ))}
          </dl>
        </>
      );
    case 2:
      return classic ? (
        <div className="catalog classic-projects">
          {projects.map((p) => (
            <article key={p.id} id={"work/" + p.id} tabIndex={-1}>
              <ProjectArtwork
                project={p}
                sizes="(min-width:760px) 420px, 90vw"
              />
              <ProjectRecord project={p} />
            </article>
          ))}
        </div>
      ) : (
        <ProjectArchive
          choose={chooseProject}
          selectedId={record}
          arrived={arrived}
        />
      );
    case 3:
      return classic ? (
        <div className="catalog">
          {achievements.map((a) => (
            <article key={a.id} id={"achievements/" + a.id} tabIndex={-1}>
              <small>
                {a.category} / {a.label}
              </small>
              <h3>{a.title}</h3>
              <strong>{a.subtitle}</strong>
              <p>
                {a.role} · {a.status}
              </p>
              <p>{a.description}</p>
              <p>{a.detail}</p>
              <p>
                {a.referenceLabel} · {a.reference}
              </p>
              <a href={a.href} target="_blank" rel="noreferrer">
                {a.linkLabel} ↗
              </a>
            </article>
          ))}
        </div>
      ) : (
        <Achievements initialId={record} />
      );
    case 4:
      return <Crew training record={record} />;
    case 5:
      return <Crew training={false} record={record} />;
    case 6:
      return (
        <>
          <div className="skills">
            {skillCategories.map((g) => (
              <div
                key={g.title}
                id={"skills/" + skillAnchor(g.title)}
                tabIndex={-1}
              >
                <h3>{g.title}</h3>
                <ul className="tags">
                  {g.skills.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <h3 className="group-title" id="certifications">
            Certifications / {certifications.length}
          </h3>
          <div className="records">
            {certifications.map((c) => (
              <details
                key={c.id}
                id={"skills/" + c.id}
                open={record === c.id}
                name="credentials"
              >
                <summary>
                  <span>
                    <small>
                      {c.issuer} · {c.date}
                    </small>
                    <strong>{c.title}</strong>
                  </span>
                  <ChevronDown size={15} />
                </summary>
                <div className="record-body">
                  <p>{c.description}</p>
                  <ul className="tags">
                    {c.skills.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                  {c.link && (
                    <a href={c.link} target="_blank" rel="noreferrer">
                      View credential ↗
                    </a>
                  )}
                </div>
              </details>
            ))}
          </div>
        </>
      );
    case 7:
      return (
        <>
          <p className="lead">{profile.invitation}</p>
          <p>{profile.contact}</p>
          <div className="channels">
            <a href={"mailto:" + profile.email}>
              {profile.email}
              <ArrowUpRight />
            </a>
            {profile.socials.map(([n, h]) => (
              <a href={h} key={n} target="_blank" rel="noreferrer">
                {n}
                <ArrowUpRight />
              </a>
            ))}
            <a href={profile.resume} target="_blank" rel="noreferrer">
              View résumé
              <ArrowUpRight />
            </a>
            <a href={profile.resume} download="Ritik_Raj_Resume.pdf">
              Download résumé
              <ArrowDownToLine />
            </a>
          </div>
          <button className="action" onClick={contact}>
            Send a message <Radio size={16} />
          </button>
        </>
      );
    default:
      return null;
  }
}
