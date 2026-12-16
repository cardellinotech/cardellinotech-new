import { Activity, ArrowUpRight, Cloud, GitPullRequest, Layers } from 'lucide-react';
import { getCaseStudy, type CaseStudyService } from '../lib/case-study';

const icons: Record<CaseStudyService, typeof Cloud> = { cicd: GitPullRequest, sre: Activity, platform: Layers, cloud: Cloud };

export default function CaseStudy({ en }: { en: boolean }) {
  const c = getCaseStudy(en);
  return <section id="case-study" className="case-section" aria-labelledby="case-study-title">
    <div className="container section">
      <div className="section-top">
        <div><p className="eyebrow">{c.eyebrow}</p><h2 id="case-study-title">{c.title[0]}<br/>{c.title[1]}</h2></div>
        <p>{c.intro}</p>
      </div>
      <dl className="case-facts">{c.facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>
      <div className="case-grid">{c.cards.map(card => {
        const Icon = icons[card.service];
        return <article className="case-card" key={card.service}>
          <div className="service-icon"><Icon size={22} aria-hidden="true"/></div>
          <span className="service-label">{card.label}</span>
          <h3>{card.title}</h3>
          <dl className="case-steps">
            <div><dt>{c.rowLabels.challenge}</dt><dd>{card.challenge}</dd></div>
            <div><dt>{c.rowLabels.approach}</dt><dd>{card.approach}</dd></div>
            <div className="case-result"><dt>{c.rowLabels.result}</dt><dd>{card.result}</dd></div>
          </dl>
        </article>;
      })}</div>
      <div className="case-foot">
        <div className="case-stack"><span>{c.stackLabel}</span><ul>{c.stack.map(tool => <li key={tool}>{tool}</li>)}</ul></div>
      </div>
      {c.more.map((brief, index) => {
        const titleId = `case-brief-${index + 1}-title`;
        return <article className="case-brief" key={brief.title} aria-labelledby={titleId}>
          <span className="service-label">{brief.label}</span>
          <h3 id={titleId}>{brief.title}</h3>
          <dl className="case-brief-facts">{brief.facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{fact.value}</dd></div>)}</dl>
          <dl className="case-brief-steps">
            <div><dt>{c.rowLabels.challenge}</dt><dd>{brief.challenge}</dd></div>
            <div><dt>{c.rowLabels.approach}</dt><dd>{brief.approach}</dd></div>
            <div className="case-result"><dt>{c.rowLabels.result}</dt><dd>{brief.result}</dd></div>
          </dl>
          <div className="case-stack"><span>{c.stackLabel}</span><ul>{brief.stack.map(tool => <li key={tool}>{tool}</li>)}</ul></div>
        </article>;
      })}
      <div className="case-end">
        <div className="case-note"><p>{c.note}</p><a href="#contact" className="text-link">{c.cta}<ArrowUpRight size={16} aria-hidden="true"/></a></div>
      </div>
    </div>
  </section>;
}
