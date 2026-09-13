import React from 'react';

export default function SubjectWidget({ subjects = [] }) {
  return (
    <div className="widget subject-widget">
      <h3>Enrolled Subjects</h3>
      {subjects.length === 0 ? (
        <p>No subjects added yet.</p>
      ) : (
        <div className="subject-tags">
          {subjects.map((sub, i) => (
            <span key={i} className="subject-chip">
              {sub}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
