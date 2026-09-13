import React from 'react';

export default function ExamWidget({ exams = [] }) {
  return (
    <div className="widget exam-widget">
      <h3>Upcoming Exams</h3>
      {exams.length === 0 ? (
        <p>No upcoming exams scheduled.</p>
      ) : (
        <ul>
          {exams.map((exam, i) => (
            <li key={i}>
              <strong>{exam.subject}</strong> - {exam.date}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
