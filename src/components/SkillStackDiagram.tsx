import React from 'react';

interface SkillStackDiagramProps {
  activeIndex: number | null;
  onSelect: (idx: number) => void;
}

const LAYERS = [
  {
    idx: 0,
    label: '01 · Cyber Security',
    sub: 'Network · Auth · Hardening',
    fill: '#E9F1F5',
    stroke: '#2C566E',
    activeFill: '#2C566E',
    text: '#1C3645',
    y: 26,
  },
  {
    idx: 1,
    label: '02 · Web Development',
    sub: 'React · TypeScript · APIs',
    fill: '#EAECE6',
    stroke: '#4B5842',
    activeFill: '#4B5842',
    text: '#232B1E',
    y: 96,
  },
  {
    idx: 2,
    label: '03 · CS Foundations',
    sub: 'Algorithms · TCP/IP · OS',
    fill: '#ECE9E1',
    stroke: '#5C5F57',
    activeFill: '#151614',
    text: '#151614',
    y: 166,
  },
];

/**
 * Purpose-built interactive 3-tier architectural stack diagram representing the
 * three skill pillars on AboutView — replaces abstract unrelated geometry.
 */
export const SkillStackDiagram: React.FC<SkillStackDiagramProps> = ({ activeIndex, onSelect }) => {
  return (
    <div className="bg-[#FAF9F6] border border-[#DFDBD2] rounded-sm p-4 space-y-3">
      <div className="flex items-center justify-between text-[11px] font-mono text-[#5C5F57]">
        <span className="uppercase tracking-[0.06em] text-[#2C566E] font-semibold">
          Stack elevation
        </span>
        <span>Select a layer</span>
      </div>

      <svg
        viewBox="0 0 380 232"
        className="w-full h-auto block"
        role="img"
        aria-label="Three-layer stack showing Cyber Security above Web Development and Computer Science Foundations"
      >
        {/* Vertical structural guide spine */}
        <line x1="28" y1="36" x2="28" y2="196" stroke="#CFCBC0" strokeWidth="1" strokeDasharray="3 4" />

        {LAYERS.map((layer) => {
          const isActive = activeIndex === layer.idx;
          return (
            <g
              key={layer.label}
              onClick={() => onSelect(layer.idx)}
              className="cursor-pointer"
              style={{
                transform: isActive ? 'translateY(-3px)' : 'translateY(0px)',
                transition: 'transform 180ms cubic-bezier(0.23, 1, 0.32, 1)',
              }}
            >
              {/* Side isometric bevel giving calm architectural depth */}
              <polygon
                points={`48,${layer.y + 42} 352,${layer.y + 42} 342,${layer.y + 52} 38,${layer.y + 52}`}
                fill={isActive ? layer.stroke : '#DDD8CC'}
                opacity={isActive ? 0.35 : 0.7}
              />
              {/* Top crisp flat architectural plate */}
              <rect
                x="48"
                y={layer.y}
                width="304"
                height="42"
                rx="2"
                fill={isActive ? layer.activeFill : layer.fill}
                stroke={layer.stroke}
                strokeWidth={isActive ? 1.8 : 1.2}
              />
              {/* Spine node dot */}
              <circle
                cx="28"
                cy={layer.y + 21}
                r={isActive ? 5 : 3.5}
                fill={isActive ? layer.activeFill : '#FAF9F6'}
                stroke={layer.stroke}
                strokeWidth="1.5"
              />
              <line x1="33" y1={layer.y + 21} x2="48" y2={layer.y + 21} stroke={layer.stroke} strokeWidth="1" />

              {/* Crisp labels */}
              <text
                x="64"
                y={layer.y + 19}
                fontSize="12"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
                fill={isActive ? '#F6F4EF' : layer.text}
              >
                {layer.label}
              </text>
              <text
                x="64"
                y={layer.y + 34}
                fontSize="10.5"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fill={isActive ? '#E4ECEF' : '#52554D'}
              >
                {layer.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
