import React from 'react';

export default function DeadlineWidget({ deadlines = [] }) {
  return (
    <div className="widget deadline-widget">
      <h3>Assignments & Deadlines</h3>
      {deadlines.length === 0 ? (
        <p>No pending deadlines.</p>
      ) : (
        <ul>
          {deadlines.map((item, i) => (
            <li key={i}>
              <span>{item.title}</span> - <small>{item.dueDate}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
