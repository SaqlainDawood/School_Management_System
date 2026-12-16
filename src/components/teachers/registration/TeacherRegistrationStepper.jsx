import React from 'react';
import { motion } from 'framer-motion';
import { FiCheck } from 'react-icons/fi';
import { TEACHER_STEPS } from './teacherRegistrationConfig';

const PERCENT = [20, 40, 60, 80, 100];

const TeacherRegistrationStepper = ({ currentStep, completedSteps, onStepClick, disabled }) => {
  const percent = PERCENT[currentStep];

  return (
    <div className="card p-5 sm:p-6" role="navigation" aria-label="Teacher registration progress">
      <ol className="flex items-start">
        {TEACHER_STEPS.map((step, i) => {
          const done = completedSteps.includes(i) && i !== currentStep;
          const active = i === currentStep;
          const Icon = step.icon;
          const clickable = !disabled && (i <= currentStep || completedSteps.includes(i - 1));
          return (
            <li key={step.key} className={`flex items-start ${i < TEACHER_STEPS.length - 1 ? 'flex-1' : ''}`}>
              <button
                type="button"
                onClick={() => clickable && onStepClick(i)}
                disabled={!clickable}
                aria-current={active ? 'step' : undefined}
                aria-label={`Step ${i + 1}: ${step.label}${done ? ' (completed)' : ''}`}
                className="flex flex-col items-center gap-2 group focus:outline-none disabled:cursor-default"
              >
                <motion.span
                  animate={{ scale: active ? 1.06 : 1 }}
                  transition={{ duration: 0.2 }}
                  className={`flex items-center justify-center rounded-full w-9 h-9 sm:w-12 sm:h-12 transition-colors
                    group-focus-visible:ring-2 group-focus-visible:ring-indigo-500 group-focus-visible:ring-offset-2 dark:group-focus-visible:ring-offset-slate-900
                    ${done ? 'bg-emerald-500 text-white'
                      : active ? 'bg-indigo-600 text-white ring-4 ring-indigo-600/15'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'}`}
                >
                  {done ? <FiCheck className="text-lg" /> : <Icon className="text-base sm:text-lg" />}
                </motion.span>
                <span
                  className={`hidden lg:block text-xs font-semibold text-center whitespace-nowrap
                    ${active ? 'text-indigo-600 dark:text-indigo-400'
                      : done ? 'text-slate-700 dark:text-slate-300'
                      : 'text-slate-400 dark:text-slate-500'}`}
                >
                  {step.label}
                </span>
              </button>
              {i < TEACHER_STEPS.length - 1 && (
                <div className="flex-1 mt-4 sm:mt-6 mx-1.5 sm:mx-3 h-0.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <motion.div
                    className="h-full bg-emerald-500"
                    initial={false}
                    animate={{ width: i < currentStep ? '100%' : '0%' }}
                    transition={{ duration: 0.35 }}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-4 sm:mt-5 flex items-center justify-between text-sm">
        <span className="text-slate-500 dark:text-slate-400">
          Step {currentStep + 1} of {TEACHER_STEPS.length}
          <span className="lg:hidden font-semibold text-indigo-600 dark:text-indigo-400">
            {' '}· {TEACHER_STEPS[currentStep].short}
          </span>
        </span>
        <span className="font-semibold text-indigo-600 dark:text-indigo-400" aria-live="polite">
          {percent}% Complete
        </span>
      </div>
      <div
        className="mt-2 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
        role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}
      >
        <motion.div
          className="h-full rounded-full bg-indigo-600"
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>
    </div>
  );
};

export default TeacherRegistrationStepper;
