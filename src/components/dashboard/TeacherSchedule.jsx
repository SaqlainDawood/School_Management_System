import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  FiBook,
  FiLayers,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiRefreshCw,
  FiAlertCircle,
  FiCoffee,
  FiPlayCircle,
  FiArrowRight,
  FiGrid,
  FiList,
} from 'react-icons/fi';
import StatsCard from './StatsCard';
import Button from '../forms/Button';
import api from '../../utils/api';

// ============================================
// Helpers
// ============================================
const DAY_BY_INDEX = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];
const WORK_DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

const toMinutes = (time) => {
  const [h, m] = String(time).split(':').map(Number);
  return h * 60 + m;
};

const ordinal = (n) => {
  const suffixes = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]}`;
};

const getStatus = (period, nowMin) => {
  if (toMinutes(period.endTime) <= nowMin) return 'completed';
  if (toMinutes(period.startTime) <= nowMin) return 'ongoing';
  return 'upcoming';
};

const formatWait = (minutes) => {
  if (minutes < 1) return 'starting now';
  if (minutes < 60) return `in ${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `in ${h}h ${m}m` : `in ${h}h`;
};

const STATUS_STYLES = {
  ongoing: {
    label: 'Ongoing',
    badge:
      'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/60',
    row: 'bg-emerald-50/60 dark:bg-emerald-950/20',
    bar: 'bg-emerald-500',
  },
  upcoming: {
    label: 'Upcoming',
    badge:
      'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900/60',
    row: '',
    bar: 'bg-indigo-500',
  },
  completed: {
    label: 'Completed',
    badge:
      'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700',
    row: 'opacity-60',
    bar: 'bg-slate-300 dark:bg-slate-600',
  },
};

const StatusBadge = ({ status }) => {
  if (!status) return null;
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap ${style.badge}`}
    >
      {status === 'ongoing' && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
      )}
      {style.label}
    </span>
  );
};

const classLabel = (period) =>
  `${period.class?.name || 'Class'}${period.section ? ` (${period.section})` : ''}`;

// ============================================
// A day's periods: table on tablet/desktop, cards on mobile
// ============================================
const DaySchedule = ({ periods, nowMin }) => (
  <>
    {/* Tablet / desktop table */}
    <div className="hidden sm:block overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <th className="px-4 py-3">Period</th>
            <th className="px-4 py-3">Time</th>
            <th className="px-4 py-3">Class</th>
            <th className="px-4 py-3">Subject</th>
            <th className="px-4 py-3">Room</th>
            {nowMin !== null && <th className="px-4 py-3 text-right">Status</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
          {periods.map((p, i) => {
            const status = nowMin !== null ? getStatus(p, nowMin) : null;
            return (
              <tr
                key={`${p.class?._id}-${p.periodNumber}-${i}`}
                className={`transition-colors ${status ? STATUS_STYLES[status].row : ''}`}
              >
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <span className="inline-flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                    {status && (
                      <span className={`w-1 h-6 rounded-full ${STATUS_STYLES[status].bar}`} />
                    )}
                    {ordinal(p.periodNumber)}
                  </span>
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap font-mono text-slate-700 dark:text-slate-300">
                  {p.startTime} - {p.endTime}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap font-medium text-slate-900 dark:text-white">
                  {classLabel(p)}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-slate-700 dark:text-slate-300">
                  {p.subject?.name || '—'}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-slate-500 dark:text-slate-400">
                  {p.room || '—'}
                </td>
                {status && (
                  <td className="px-4 py-3.5 whitespace-nowrap text-right">
                    <StatusBadge status={status} />
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>

    {/* Mobile cards */}
    <div className="sm:hidden p-3 space-y-2.5">
      {periods.map((p, i) => {
        const status = nowMin !== null ? getStatus(p, nowMin) : null;
        return (
          <div
            key={`${p.class?._id}-${p.periodNumber}-${i}`}
            className={`relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 ${
              status ? STATUS_STYLES[status].row : ''
            }`}
          >
            {status && (
              <span className={`absolute left-0 top-0 bottom-0 w-1 ${STATUS_STYLES[status].bar}`} />
            )}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {ordinal(p.periodNumber)} Period
                </p>
                <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white truncate">
                  {p.subject?.name || '—'}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                  {classLabel(p)}
                </p>
              </div>
              <StatusBadge status={status} />
            </div>
            <div className="mt-2.5 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-mono">
                <FiClock /> {p.startTime} - {p.endTime}
              </span>
              {p.room && (
                <span className="inline-flex items-center gap-1.5">
                  <FiMapPin /> {p.room}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  </>
);

const EmptyBlock = ({ icon: Icon = FiCoffee, title, description }) => (
  <div className="flex flex-col items-center justify-center text-center px-6 py-10">
    <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mb-3">
      <Icon className="text-2xl" aria-hidden="true" />
    </div>
    <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</h4>
    {description && (
      <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md">
        {description}
      </p>
    )}
  </div>
);

const ScheduleSkeleton = () => (
  <div className="p-5 space-y-3 animate-pulse">
    {[1, 2, 3].map((i) => (
      <div key={i} className="h-12 rounded-lg bg-slate-100 dark:bg-slate-800" />
    ))}
  </div>
);

const sortPeriods = (list = []) =>
  [...list].sort((a, b) => {
    const pDiff = (Number(a.periodNumber) || 0) - (Number(b.periodNumber) || 0);
    if (pDiff !== 0) return pDiff;
    return toMinutes(a.startTime || '00:00') - toMinutes(b.startTime || '00:00');
  });

// ============================================
// Main component
// ============================================
const TeacherSchedule = ({ showViewFullButton = false, showWeeklyGridDefault = false }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [now, setNow] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [weeklyMode, setWeeklyMode] = useState(showWeeklyGridDefault ? 'grid' : 'day');

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const response = await api.get('/api/timetable/my-schedule');
      setData(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching teacher schedule:', err);
      // keep showing the last good data on a silent refresh failure
      if (!silent) {
        setError(
          err.response?.data?.message || 'Unable to load your teaching schedule right now.'
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // initial load + pick up admin changes when the teacher returns to this tab
  useEffect(() => {
    load();
    const onFocus = () => load(true);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [load]);

  // keep ongoing / completed / next-class status live
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const weekly = data?.weekly || {};
  const summary = data?.summary || {};
  const todayKey = DAY_BY_INDEX[now.getDay()];
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const visibleDays = weekly.sunday?.length ? [...WORK_DAYS, 'sunday'] : WORK_DAYS;
  const activeDay =
    selectedDay || (visibleDays.includes(todayKey) ? todayKey : 'monday');

  const todayPeriods = useMemo(() => sortPeriods(weekly[todayKey] || []), [weekly, todayKey]);
  const activeDayPeriods = useMemo(
    () => sortPeriods(weekly[activeDay] || []),
    [weekly, activeDay]
  );

  // Derive actual period numbers present across weekly schedule (never invent empty periods)
  const weeklyPeriodNumbers = useMemo(() => {
    const set = new Set();
    visibleDays.forEach((d) => {
      (weekly[d] || []).forEach((p) => {
        if (p.periodNumber != null) set.add(Number(p.periodNumber));
      });
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [weekly, visibleDays]);
  const completedCount = todayPeriods.filter((p) => getStatus(p, nowMin) === 'completed').length;
  const remainingCount = todayPeriods.length - completedCount;
  const ongoing = todayPeriods.find((p) => getStatus(p, nowMin) === 'ongoing');
  const next = todayPeriods.find((p) => getStatus(p, nowMin) === 'upcoming');

  const todayLabel = now.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const noTimetableMessage = summary.hasAssignments
    ? 'You have classes assigned, but no timetable has been configured for you yet. Please contact the administrator.'
    : 'No timetable has been configured for you yet. Once the administrator schedules your periods, they will appear here.';

  if (error && !data) {
    return (
      <div className="card p-6 border border-amber-200/70 dark:border-amber-900/40 bg-amber-50/30 dark:bg-amber-950/10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center text-xl shrink-0">
              <FiAlertCircle />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Teaching schedule unavailable
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">{error}</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" icon={FiRefreshCw} onClick={() => load()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-5 sm:space-y-6">
      {/* ── Schedule summary ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard
          title="Classes Assigned"
          value={summary.assignedClasses}
          icon={FiBook}
          color="primary"
          loading={loading}
        />
        <StatsCard
          title="Subjects Assigned"
          value={summary.assignedSubjects}
          icon={FiLayers}
          color="info"
          loading={loading}
        />
        <StatsCard
          title="Periods Today"
          value={todayPeriods.length}
          icon={FiCalendar}
          color="warning"
          loading={loading}
        />
        <StatsCard
          title="Completed"
          value={completedCount}
          icon={FiCheckCircle}
          color="success"
          loading={loading}
        />
        <StatsCard
          title="Remaining"
          value={remainingCount}
          icon={FiClock}
          color="secondary"
          loading={loading}
        />
        <StatsCard
          title="Next Class"
          value={next ? next.startTime : '—'}
          subtitle={
            next
              ? `${next.subject?.name || 'Class'} · ${classLabel(next)}`
              : todayPeriods.length > 0 && !ongoing
              ? 'Done for today'
              : 'Nothing upcoming'
          }
          icon={FiPlayCircle}
          color="primary"
          loading={loading}
        />
      </div>

      {/* ── Today's Teaching Schedule ── */}
      <div className="card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Today&rsquo;s Teaching Schedule
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">{todayLabel}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={FiRefreshCw}
              loading={refreshing}
              onClick={() => load(true)}
            >
              Refresh
            </Button>
            {showViewFullButton && (
              <Link
                to="/teacher/timetable"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm"
              >
                <FiCalendar className="text-xs" />
                <span>View Full Timetable</span>
                <FiArrowRight className="text-xs" />
              </Link>
            )}
          </div>
        </div>

        {/* Ongoing / next class banner */}
        {!loading && (ongoing || next) && (
          <div
            className={`px-4 sm:px-5 py-3 border-b text-sm flex flex-wrap items-center gap-x-2 gap-y-1 ${
              ongoing
                ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-200'
                : 'bg-indigo-50/70 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/40 text-indigo-800 dark:text-indigo-200'
            }`}
          >
            <FiPlayCircle className="shrink-0" />
            {ongoing ? (
              <span>
                <strong>Ongoing now:</strong> {ongoing.subject?.name} · {classLabel(ongoing)} until{' '}
                {ongoing.endTime}
                {next && (
                  <span className="opacity-80">
                    {' '}
                    — next at {next.startTime} ({classLabel(next)})
                  </span>
                )}
              </span>
            ) : (
              <span>
                <strong>Next class:</strong> {next.subject?.name} · {classLabel(next)} at{' '}
                {next.startTime}{' '}
                <span className="opacity-80">
                  ({formatWait(toMinutes(next.startTime) - nowMin)})
                </span>
              </span>
            )}
          </div>
        )}

        {loading ? (
          <ScheduleSkeleton />
        ) : todayPeriods.length === 0 ? (
          <EmptyBlock
            title="No classes scheduled for today."
            description={
              !summary.hasTimetable
                ? noTimetableMessage
                : 'Enjoy the free day, or check the weekly timetable below.'
            }
          />
        ) : (
          <>
            <DaySchedule periods={todayPeriods} nowMin={nowMin} />
            {!ongoing && !next && (
              <p className="px-5 py-3 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
                All of today&rsquo;s classes are completed.
              </p>
            )}
          </>
        )}
      </div>

      {/* ── My Weekly Timetable ── */}
      <div className="card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              My Weekly Timetable
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {summary.hasTimetable
                ? `${summary.totalPeriodsWeek} ${
                    summary.totalPeriodsWeek === 1 ? 'period' : 'periods'
                  } per week`
                : 'Your complete weekly teaching schedule'}
            </p>
          </div>

          {summary.hasTimetable && (
            <div className="hidden md:inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setWeeklyMode('grid')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  weeklyMode === 'grid'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <FiGrid className="text-xs" /> Weekly Grid
              </button>
              <button
                type="button"
                onClick={() => setWeeklyMode('day')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  weeklyMode === 'day'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                <FiList className="text-xs" /> Day Tabs
              </button>
            </div>
          )}
        </div>

        {/* Desktop Weekly Matrix View */}
        {!loading && summary.hasTimetable && weeklyMode === 'grid' && weeklyPeriodNumbers.length > 0 && (
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3 px-4 font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider w-28">
                    Period
                  </th>
                  {visibleDays.map((day) => {
                    const isToday = day === todayKey;
                    return (
                      <th
                        key={day}
                        className={`py-3 px-3 font-bold uppercase tracking-wider border-l border-slate-200/80 dark:border-slate-800 ${
                          isToday
                            ? 'bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span>{capitalize(day)}</span>
                          {isToday && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-600 text-white">
                              Today
                            </span>
                          )}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {weeklyPeriodNumbers.map((periodNum) => (
                  <tr key={periodNum} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/20">
                    <td className="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200 bg-slate-50/50 dark:bg-slate-800/30 whitespace-nowrap align-top">
                      {ordinal(periodNum)} Period
                    </td>
                    {visibleDays.map((day) => {
                      const matches = (weekly[day] || []).filter(
                        (p) => Number(p.periodNumber) === periodNum
                      );
                      const isToday = day === todayKey;
                      return (
                        <td
                          key={day}
                          className={`py-2.5 px-2.5 border-l border-slate-100 dark:border-slate-800/70 align-top ${
                            isToday ? 'bg-indigo-50/20 dark:bg-indigo-950/10' : ''
                          }`}
                        >
                          {matches.length === 0 ? (
                            <span className="text-slate-300 dark:text-slate-600">—</span>
                          ) : (
                            <div className="space-y-1.5">
                              {matches.map((slot, idx) => (
                                <div
                                  key={`${slot.class?._id || idx}-${slot.startTime}`}
                                  className="p-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 shadow-2xs"
                                >
                                  <p className="font-bold text-slate-900 dark:text-white truncate">
                                    {slot.subject?.name || 'Subject'}
                                  </p>
                                  <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 truncate mt-0.5">
                                    {classLabel(slot)}
                                  </p>
                                  <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                                    <span>
                                      {slot.startTime}–{slot.endTime}
                                    </span>
                                    {slot.room && <span>Rm {slot.room}</span>}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Day Tabs (Always shown on mobile, or on desktop when Day Tabs selected) */}
        <div className={weeklyMode === 'grid' && summary.hasTimetable ? 'md:hidden' : ''}>
          {/* Day tabs */}
          <div
            role="tablist"
            aria-label="Weekdays"
            className="flex gap-1.5 overflow-x-auto px-3 sm:px-4 py-3 border-b border-slate-100 dark:border-slate-800"
          >
            {visibleDays.map((day) => {
              const count = weekly[day]?.length || 0;
              const isActive = day === activeDay;
              const isToday = day === todayKey;
              return (
                <button
                  key={day}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedDay(day)}
                  className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>
                    <span className="sm:hidden">{capitalize(day).slice(0, 3)}</span>
                    <span className="hidden sm:inline">{capitalize(day)}</span>
                  </span>
                  {isToday && (
                    <span
                      className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400'
                      }`}
                    >
                      Today
                    </span>
                  )}
                  <span
                    className={`min-w-[1.25rem] text-center text-[10px] px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {loading ? (
            <ScheduleSkeleton />
          ) : !summary.hasTimetable ? (
            <EmptyBlock
              icon={FiCalendar}
              title="No timetable configured"
              description={noTimetableMessage}
            />
          ) : activeDayPeriods.length === 0 ? (
            <EmptyBlock
              title={`No periods on ${capitalize(activeDay)}`}
              description="You have no classes scheduled on this day."
            />
          ) : (
            <DaySchedule
              periods={activeDayPeriods}
              nowMin={activeDay === todayKey ? nowMin : null}
            />
          )}
        </div>
      </div>
    </section>
  );
};

export default TeacherSchedule;
