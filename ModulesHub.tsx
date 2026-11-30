import { bonusModes, levels } from '../data';
import { sfx } from '../sound';
import type { DifficultyLevel, Progress, SessionMode } from '../types';

/**
 * Menú de los 8 módulos de aprendizaje, con los 3 colores de reto.
 *
 * Unifica la portada de hitzBIDAIA con sus apps hermanas (mateBIDAIA y
 * mugiBIDAIA): una rejilla de tarjetas 3D, cada una con tres botones de
 * color para elegir el reto. Los 8 módulos ya existían por dentro
 * (6 niveles de `levels` + 2 mundos de `bonusModes`); aquí solo se muestran
 * todos a la vez en vez de obligar a recorrer la ruta.
 *
 * Accesibilidad (WCAG 1.4.1): el color nunca va solo. Cada reto lleva
 * además su forma geométrica (● ■ ★) y su nombre escrito.
 */

type Ui = 'es' | 'eu';

interface ModulesHubProps {
  progress: Progress;
  setProgress: (patch: Partial<Progress> | ((prev: Progress) => Partial<Progress>)) => void;
  onStart: (levelId: number | null, mode?: SessionMode, nodeKey?: string) => void;
  onOpenPath: () => void;
}

interface ChallengeDef {
  key: DifficultyLevel;
  glyph: string;
  name: { es: string; eu: string };
  hint: { es: string; eu: string };
}

/** Los tres retos, con el mismo código de color que las apps hermanas. */
const CHALLENGES: ChallengeDef[] = [
  {
    key: 'bajo',
    glyph: '●',
    name: { es: 'Suave', eu: 'Leuna' },
    hint: { es: 'Menos opciones y más ayudas', eu: 'Aukera gutxiago eta laguntza gehiago' },
  },
  {
    key: 'medio',
    glyph: '■',
    name: { es: 'Normal', eu: 'Normala' },
    hint: { es: 'El reto de siempre', eu: 'Ohiko erronka' },
  },
  {
    key: 'alto',
    glyph: '★',
    name: { es: 'Reto', eu: 'Erronka' },
    hint: { es: 'Más palabras y menos pistas', eu: 'Hitz gehiago eta pista gutxiago' },
  },
];

const TXT = {
  title: { es: '📚 Módulos de aprendizaje', eu: '📚 Ikaskuntza-moduluak' },
  sub: {
    es: 'Elige un módulo y luego su <b>color de reto</b>. Puedes empezar por donde quieras: los 8 están siempre abiertos.',
    eu: 'Aukeratu modulu bat eta gero bere <b>erronka-kolorea</b>. Nahi duzun lekutik has zaitezke: 8ak beti daude zabalik.',
  },
  challengeLabel: { es: 'Reto elegido', eu: 'Aukeratutako erronka' },
  moduleWord: { es: 'MÓDULO', eu: 'MODULUA' },
  bonusWord: { es: 'MUNDO ESPECIAL', eu: 'MUNDU BEREZIA' },
  pathBtn: { es: '🗺️ Ver la ruta de aprendizaje', eu: '🗺️ Ikusi ikaskuntza-bidea' },
  noStars: { es: 'Aún sin estrellas', eu: 'Izarrik gabe oraindik' },
  starsLabel: { es: 'estrellas', eu: 'izar' },
};

interface ModuleCard {
  id: number;
  emoji: string;
  title: string;
  sub: string;
  skill?: string;
  bonus: boolean;
}

export function ModulesHub({ progress, setProgress, onStart, onOpenPath }: ModulesHubProps) {
  const ui: Ui = progress.uiLang === 'eu' ? 'eu' : 'es';
  const active = progress.difficultyLevel;

  const cards: ModuleCard[] = [
    ...levels.map((l) => ({
      id: l.id,
      emoji: l.emoji,
      title: l[ui].title,
      sub: l[ui].sub,
      skill: l[ui].skill,
      bonus: false,
    })),
    ...bonusModes.map((b) => ({
      id: b.id,
      emoji: b.emoji,
      title: b[ui].title,
      sub: b[ui].sub,
      bonus: true,
    })),
  ];

  /** Estrellas conseguidas en ese módulo (0-3). */
  function starsOf(id: number): number {
    return Math.max(0, Math.min(3, progress.stars[id - 1] ?? 0));
  }

  function play(id: number, challenge: DifficultyLevel) {
    sfx('click', progress.sound);
    if (challenge !== progress.difficultyLevel) setProgress({ difficultyLevel: challenge });
    onStart(id, 'level');
  }

  return (
    <section className="hb-hub" aria-labelledby="hbHubTitle">
      <header className="hb-hero">
        <h2 id="hbHubTitle">{TXT.title[ui]}</h2>
        <p dangerouslySetInnerHTML={{ __html: TXT.sub[ui] }} />
      </header>

      {/* Selector global del reto: mismo color, forma y nombre que en las tarjetas */}
      <div className="hb-filter" role="group" aria-label={TXT.challengeLabel[ui]}>
        <span className="hb-filter-label">{TXT.challengeLabel[ui]}</span>
        {CHALLENGES.map((c) => (
          <button
            key={c.key}
            type="button"
            className={`hb-filter-btn ${c.key} ${active === c.key ? 'active' : ''}`}
            aria-pressed={active === c.key}
            title={c.hint[ui]}
            onClick={() => {
              sfx('click', progress.sound);
              setProgress({ difficultyLevel: c.key });
            }}
          >
            <span aria-hidden="true">{c.glyph}</span>
            <span>{c.name[ui]}</span>
          </button>
        ))}
      </div>

      <div className="hb-grid">
        {cards.map((card, i) => {
          const stars = starsOf(card.id);
          return (
            <article key={card.id} className={`hb-card ${card.bonus ? 'bonus' : ''}`}>
              <div className="hb-card-head">
                <span className="hb-card-emoji" aria-hidden="true">{card.emoji}</span>
                <div className="hb-card-copy">
                  <span className="hb-card-num">
                    {card.bonus ? TXT.bonusWord[ui] : `${TXT.moduleWord[ui]} ${i + 1}`}
                    {card.skill ? ` · ${card.skill}` : ''}
                  </span>
                  <h3 className="hb-card-title">{card.title}</h3>
                </div>
              </div>

              <p className="hb-card-sub">{card.sub}</p>

              <p className="hb-card-stars" aria-label={`${stars} ${TXT.starsLabel[ui]}`}>
                {stars > 0 ? '⭐'.repeat(stars) + '☆'.repeat(3 - stars) : <small>{TXT.noStars[ui]}</small>}
              </p>

              <div className="hb-card-pills">
                {CHALLENGES.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    className={`hb-pill ${c.key} ${active === c.key ? 'current' : ''}`}
                    onClick={() => play(card.id, c.key)}
                    aria-label={`${card.title} · ${c.name[ui]} (${c.hint[ui]})`}
                    title={c.hint[ui]}
                  >
                    <span className="hb-pill-glyph" aria-hidden="true">{c.glyph}</span>
                    <span className="hb-pill-name">{c.name[ui]}</span>
                  </button>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      <div className="hb-foot">
        <button type="button" className="duo-btn duo-btn-outline" onClick={() => { sfx('click', progress.sound); onOpenPath(); }}>
          {TXT.pathBtn[ui]}
        </button>
      </div>
    </section>
  );
}
