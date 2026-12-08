import React from 'react';

export default function SectionHead({ label, title, text, light = false }) {
  return (
    <div className={`section-head${light ? ' on-dark' : ''}`}>
      <div className="kicker">{label}</div>
      <div>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
    </div>
  );
}
