import { useState } from 'react';

// Plutchik's 8 primary emotions with colors and secondary emotions
const EMOTIONS = [
  {
    name: 'Joy',
    color: '#FCD34D',
    darkColor: '#F59E0B',
    secondary: ['Serenity', 'Ecstasy'],
    angle: 0,
  },
  {
    name: 'Trust',
    color: '#6EE7B7',
    darkColor: '#10B981',
    secondary: ['Acceptance', 'Admiration'],
    angle: 45,
  },
  {
    name: 'Fear',
    color: '#86EFAC',
    darkColor: '#22C55E',
    secondary: ['Apprehension', 'Terror'],
    angle: 90,
  },
  {
    name: 'Surprise',
    color: '#93C5FD',
    darkColor: '#3B82F6',
    secondary: ['Distraction', 'Amazement'],
    angle: 135,
  },
  {
    name: 'Sadness',
    color: '#818CF8',
    darkColor: '#6366F1',
    secondary: ['Pensiveness', 'Grief'],
    angle: 180,
  },
  {
    name: 'Disgust',
    color: '#C4B5FD',
    darkColor: '#8B5CF6',
    secondary: ['Boredom', 'Loathing'],
    angle: 225,
  },
  {
    name: 'Anger',
    color: '#FCA5A5',
    darkColor: '#EF4444',
    secondary: ['Annoyance', 'Rage'],
    angle: 270,
  },
  {
    name: 'Anticipation',
    color: '#FBB74B',
    darkColor: '#F97316',
    secondary: ['Interest', 'Vigilance'],
    angle: 315,
  },
];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export default function EmotionWheel({ selected, onSelect, intensity, onIntensityChange }) {
  const [hovered, setHovered] = useState(null);

  const cx = 160;
  const cy = 160;
  const outerRadius = 140;
  const innerRadius = 50;
  const sliceAngle = 360 / 8; // 45° per emotion

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative">
        <svg
          width="320"
          height="320"
          viewBox="0 0 320 320"
          className="drop-shadow-xl"
          aria-label="Emotion wheel"
        >
          {/* Outer ring */}
          {EMOTIONS.map((emotion, i) => {
            const start = emotion.angle - sliceAngle / 2;
            const end = emotion.angle + sliceAngle / 2;
            const isSelected = selected === emotion.name;
            const isHovered = hovered === emotion.name;
            const scale = isSelected ? 1.05 : isHovered ? 1.02 : 1;
            const midAngle = emotion.angle;
            const labelR = outerRadius - 22;
            const labelPos = polarToCartesian(cx, cy, labelR, midAngle);

            return (
              <g
                key={emotion.name}
                style={{ cursor: 'pointer', transform: `scale(${scale})`, transformOrigin: `${cx}px ${cy}px`, transition: 'transform 0.2s ease' }}
                onClick={() => onSelect(emotion.name)}
                onMouseEnter={() => setHovered(emotion.name)}
                onMouseLeave={() => setHovered(null)}
                role="button"
                aria-label={emotion.name}
              >
                {/* Outer wedge */}
                <path
                  d={describeArc(cx, cy, outerRadius, start, end)}
                  fill={isSelected ? emotion.darkColor : emotion.color}
                  stroke="white"
                  strokeWidth="2"
                  opacity={isSelected ? 1 : isHovered ? 0.9 : 0.82}
                />
                {/* Inner ring segment */}
                <path
                  d={`M ${polarToCartesian(cx, cy, innerRadius, start).x} ${polarToCartesian(cx, cy, innerRadius, start).y}
                      A ${innerRadius} ${innerRadius} 0 0 1 ${polarToCartesian(cx, cy, innerRadius, end).x} ${polarToCartesian(cx, cy, innerRadius, end).y}
                      L ${polarToCartesian(cx, cy, outerRadius, end).x} ${polarToCartesian(cx, cy, outerRadius, end).y}
                      A ${outerRadius} ${outerRadius} 0 0 0 ${polarToCartesian(cx, cy, outerRadius, start).x} ${polarToCartesian(cx, cy, outerRadius, start).y} Z`}
                  fill="none"
                />
                {/* Label */}
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="11"
                  fontWeight={isSelected ? '700' : '600'}
                  fill={isSelected ? 'white' : '#1e293b'}
                  className="select-none pointer-events-none"
                >
                  {emotion.name}
                </text>
              </g>
            );
          })}

          {/* Center circle */}
          <circle cx={cx} cy={cy} r={innerRadius} fill="white" className="dark:fill-slate-900" stroke="#e2e8f0" strokeWidth="2" />
          {selected ? (
            <>
              <text x={cx} y={cy - 8} textAnchor="middle" dominantBaseline="middle" fontSize="13" fontWeight="700" fill="#6366f1">
                {selected}
              </text>
              <text x={cx} y={cy + 12} textAnchor="middle" dominantBaseline="middle" fontSize="10" fill="#94a3b8">
                selected
              </text>
            </>
          ) : (
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fontSize="11" fill="#94a3b8">
              tap emotion
            </text>
          )}
        </svg>
      </div>

      {/* Selected emotion + intensity */}
      {selected && (
        <div className="w-full max-w-xs animate-slide-up">
          <div className="glass-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                Feeling: <span className="gradient-text">{selected}</span>
              </p>
              <span className="badge bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-400">
                Intensity {intensity}/5
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={intensity}
              onChange={e => onIntensityChange(Number(e.target.value))}
              className="w-full"
              aria-label="Emotion intensity"
            />
            <div className="flex justify-between text-xs text-slate-400">
              <span>Mild</span>
              <span>Moderate</span>
              <span>Intense</span>
            </div>
          </div>
        </div>
      )}

      {/* Quick select chips (fallback / secondary) */}
      <div className="flex flex-wrap gap-2 justify-center max-w-sm">
        {EMOTIONS.map(e => (
          <button
            key={e.name}
            onClick={() => onSelect(e.name)}
            style={{ backgroundColor: selected === e.name ? e.darkColor : e.color + '55', borderColor: selected === e.name ? e.darkColor : 'transparent' }}
            className={`text-xs font-semibold px-3 py-1 rounded-full border-2 transition-all duration-200 ${selected === e.name ? 'text-white shadow-md scale-105' : 'text-slate-700 dark:text-slate-200 hover:scale-105'}`}
          >
            {e.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export { EMOTIONS };
