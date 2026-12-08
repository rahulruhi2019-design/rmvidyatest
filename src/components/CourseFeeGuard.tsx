import React from 'react';
import { useApp } from '../context/AppContext';
import type { CourseKey } from '../types';

interface CourseFeeGuardProps {
  courseKey: CourseKey;
  courseLabel: string;
  children: React.ReactNode;
}

export const CourseFeeGuard: React.FC<CourseFeeGuardProps> = ({
  courseKey,
  courseLabel,
  children,
}) => {
  const { activeCandidate, navigate } = useApp();

  const isLocked =
    activeCandidate &&
    Array.isArray(activeCandidate.paidCourses) &&
    !activeCandidate.paidCourses.includes(courseKey);

  if (isLocked) {
    return (
      <div className="max-w-3xl mx-auto my-8 px-4 sm:px-page-margin">
        <div className="card-3d-metric border-2 border-light-error rounded-lg p-6 flex flex-col gap-gutter-md">
          <div className="flex items-center gap-2 text-light-error">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              lock
            </span>
            <h2 className="font-headline text-headline-md">Course Locked — Fee Not Paid</h2>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            You are logged in as <strong>{activeCandidate.name}</strong> ({activeCandidate.trackLabel}),
            but your paid plan does not include the <strong>{courseLabel}</strong>.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="btn-3d-navy px-4 py-2.5 rounded-sm text-light-on-primary font-label text-label-sm"
            >
              Go to My Paid Course(s)
            </button>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="btn-3d-gold px-4 py-2.5 rounded-sm text-white font-label text-label-sm"
            >
              Register &amp; Pay Fee for This Course
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
