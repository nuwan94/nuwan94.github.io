import { Fragment, useState } from 'react';
import { lightChipLogos, TechIcon, techLabels } from '@/components/site/tech-icons';
import type { Diagram } from '@/data/architectures';
import { track } from '@/lib/track';

// Interactive architecture diagram: layers top to bottom, click a part to see
// what it does and which parts it talks to. Everything else dims.
export function ArchDiagram({ diagram, project }: { diagram: Diagram; project: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const nodes = diagram.layers.flatMap((l) => l.nodes);
  const node = nodes.find((n) => n.id === selected);
  // Links work both ways, whichever side declared them.
  const linked = new Set(
    node
      ? [node.id, ...nodes.filter((n) => n.links?.includes(node.id) || node.links?.includes(n.id)).map((n) => n.id)]
      : [],
  );
  const neighbours = node ? nodes.filter((n) => n.id !== node.id && linked.has(n.id)) : [];

  const pick = (id: string) => {
    const next = id === selected ? null : id;
    setSelected(next);
    if (next) track('arch-node', { project, node: next });
  };

  return (
    <figure className="arch" aria-label={`${project} architecture`}>
      <figcaption className="pp-label">Architecture</figcaption>
      <p className="arch-sum">{diagram.summary}</p>
      <div className="arch-layers">
        {diagram.layers.map((layer) => (
          <Fragment key={layer.label}>
            <div className="arch-layer">
              <small>{layer.label}</small>
              <div className="arch-nodes">
                {layer.nodes.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    data-sfx="none"

                    aria-pressed={n.id === selected}
                    className={`arch-node ${n.id === selected ? 'on' : ''} ${node && n.id !== selected && linked.has(n.id) ? 'linked' : ''} ${node && !linked.has(n.id) ? 'dim' : ''}`}
                    onClick={() => pick(n.id)}
                  >
                    {n.tech && (
                      <span className="arch-logos">
                        {n.tech.slice(0, 3).map((t) => (
                          <span key={t} className={lightChipLogos.has(t) ? 'light' : ''}>
                            <TechIcon name={t} size={14} />
                          </span>
                        ))}
                      </span>
                    )}
                    {n.label}
                  </button>
                ))}
              </div>
            </div>
          </Fragment>
        ))}
      </div>
      <div className="arch-info" aria-live="polite">
        {node ? (
          <>
            <b>{node.label}</b>
            <p>{node.note}</p>
            {node.tech && (
              <div className="arch-tech">
                {node.tech.map((t) => (
                  <span key={t}>{techLabels[t]}</span>
                ))}
              </div>
            )}
            {neighbours.length > 0 && (
              <p className="arch-talks">
                Connects to:{' '}
                {neighbours.map((n) => (
                  <button key={n.id} type="button" data-sfx="none" onClick={() => pick(n.id)}>
                    {n.label}
                  </button>
                ))}
              </p>
            )}
          </>
        ) : (
          <p className="arch-hint">Select a part to see what it does and what it connects to.</p>
        )}
      </div>
    </figure>
  );
}
