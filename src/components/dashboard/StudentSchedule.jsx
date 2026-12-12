import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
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
  FiUser,
  FiLayers,
} from 'react-icons/fi';
import StatsCard from './StatsCard';
import Button from '../forms/Button';
import api from '../../utils/api';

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

const capitalize = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : '');

const toMinutes = (time) => {
  if (!time || typeof time !== 'string' || !time.includes(':')) return null;
  const [h, m] = time.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
};

const ordinal = (n) => {
  const num = Number(n);
  if (!num) return `P${n ?? ''}`;
  const suffixes = ['th', 'st', 'nd', 'rd'];
  const v = num % 100;
  return `${num}${suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]}`;
};

const sortPeriods = (list) =>
  [...(list || [])].sort((a, b) => {
    const pDiff = (Number(a.periodNumber) || 0) - (Number(b.periodNumber) || 0);
    if (pDiff !== 0) return pDiff;
    return String(a.startTime || '').localeCompare(String(b.startTime || ''));
  });

const getStatus = (period, nowMin) => {
  if (nowMin === null) return null;
  const start = toMinutes(period.startTime);
  const end = toMinutes(period.endTime);
  if (start === null || end === null) return null;
  if (end <= nowMin) return 'completed';
  if (start <= nowMin) return 'ongoing';
  return 'upcoming';
};

const formatWait = (minutes) => {
  if (minutes == null) return '';
  if (minutes < 1) return 'starting now';
  if (minutes < 60) return `in ${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `in ${h}h ${m}m` : `in ${h}h`;
};

const getTeacherName = (slot) =>
  slot?.teacher?.user?.name || slot?.teacher?.name || 'Assigned Faculty';

const getSubjectName = (slot) => slot?.subject?.name || slot?.subjectName || 'Class Session';

const getSlotClassLabel = (slot, fallbackClass, fallbackSection) => {
  const clsName =
    slot?.class?.name ||
    (typeof slot?.class === 'string' && slot.class.length < 24 ? slot.class : '') ||
    fallbackClass;
  const sec = slot?.section?.name || slot?.section || fallbackSection;
  if (!clsName && !sec) return 'Your Class';
  return `${clsName || 'Class'}${sec ? ` (${sec})` : ''}`;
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
    row: 'opacity-65',
    bar: 'bg-slate-300 dark:bg-slate-600',
  },
};

const LessonStatusBadge = ({ status }) => {
  if (!status || !STATUS_STYLES[status]) return null;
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

const DayLessonList = ({ periods, nowMin, classNameLabel, sectionLabel }) => (
  <>
    {/* Desktop / Tablet Table */}
    <div className="hidden sm:block overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <th className="px-4 py-3">Period</th>
            <th className="px-4 py-3">Time</th>
            <th className="px-4 py-3">Subject</th>
            <th className="px-4 py-3">Teacher</th>
            <th className="px-4 py-3">Class / Room</th>
            {nowMin !== null && <th className="px-4 py-3 text-right">Status</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-sm">
          {periods.map((p, i) => {
            const status = nowMin !== null ? getStatus(p, nowMin) : null;
            return (
              <tr
                key={`${p.periodNumber ?? i}-${p.startTime || i}`}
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
                <td className="px-4 py-3.5 whitespace-nowrap font-mono text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {p.startTime && p.endTime ? `${p.startTime} - ${p.endTime}` : '—'}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap font-semibold text-slate-900 dark:text-white">
                  {getSubjectName(p)}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-slate-700 dark:text-slate-300">
                  {getTeacherName(p)}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-slate-500 dark:text-slate-400 text-xs">
                  <span>{getSlotClassLabel(p, classNameLabel, sectionLabel)}</span>
                  {p.room && (
                    <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                      <FiMapPin className="text-[10px]" /> {p.room}
                    </span>
                  )}
                </td>
                {nowMin !== null && (
                  <td className="px-4 py-3.5 whitespace-nowrap text-right">
                    <LessonStatusBadge status={status} />
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>

    {/* Mobile Cards */}
    <div className="sm:hidden divide-y divide-slate-100 dark:divide-slate-800/60">
      {periods.map((p, i) => {
        const status = nowMin !== null ? getStatus(p, nowMin) : null;
        return (
          <div
            key={`${p.periodNumber ?? i}-${p.startTime || i}`}
            className={`p-4 flex gap-3 ${status ? STATUS_STYLES[status].row : ''}`}
          >
            <div
              className={`w-1 rounded-full shrink-0 ${
                status ? STATUS_STYLES[status].bar : 'bg-indigo-500'
              }`}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {getSubjectName(p)}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5 mt-0.5 truncate">
                    <FiUser className="shrink-0 text-[11px] text-indigo-500" />
                    {getTeacherName(p)}
                  </p>
                </div>
                <LessonStatusBadge status={status} />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                  {ordinal(p.periodNumber)} Period
                </span>
                {p.startTime && p.endTime && (
                  <span className="font-mono">{p.startTime} - {p.endTime}</span>
                )}
                <span>{getSlotClassLabel(p, classNameLabel, sectionLabel)}</span>
                {p.room && (
                  <span className="inline-flex items-center gap-1">
                    <FiMapPin className="text-[11px]" /> Room {p.room}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  </>
);

const ScheduleSkeleton = () => (
  <div className="p-5 space-y-3 animate-pulse">
    {[0, 1, 2].map((i) => (
      <div key={i} className="h-12 rounded-xl bg-slate-100 dark:bg-slate-800/60" />
    ))}
  </div>
);

const EmptyScheduleBlock = ({ icon: Icon = FiCoffee, title, description }) => (
  <div className="p-8 text-center">
    <div className="mx-auto w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center text-lg">
      <Icon />
    </div>
    <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">{title}</p>
    {description && (
      <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
        {description}
      </p>
    )}
  </div>
);

const StudentSchedule = ({
  compactTodayOnly = false,
  showViewFullButton = false,
  showWeeklyGridDefault = true,
  studentProfile = null,
}) => {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [now, setNow] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [weeklyMode, setWeeklyMode] = useState(showWeeklyGridDefault ? 'grid' : 'day');

  const fetchTimetable = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    try {
      const response = await api.get('/api/timetable/my-timetable');
      setPayload(response.data || {});
      setError('');
    } catch (err) {
      console.error('Error fetching student timetable:', err);
      if (!silent) {
        setError(
          err.response?.data?.message ||
            'Unable to load your class timetable right now. Please try again.'
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTimetable(false);
  }, [fetchTimetable]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const weekly = useMemo(() => {
    const raw = payload?.timetable || payload?.weekly || {};
    const normalized = {};
    Object.entries(raw).forEach(([dayKey, slots]) => {
      if (Array.isArray(slots)) {
        normalized[dayKey.toLowerCase()] = slots;
      }
    });
    return normalized;
  }, [payload]);

  const classMeta = useMemo(() => {
    let firstSlot = null;
    for (const daySlots of Object.values(weekly)) {
      if (daySlots.length > 0) {
        firstSlot = daySlots[0];
        break;
      }
    }
    const clsName =
      payload?.class?.name ||
      firstSlot?.class?.name ||
      studentProfile?.class?.name ||
      (typeof studentProfile?.class === 'string' && studentProfile.class.length < 24
        ? studentProfile.class
        : '');
    const secName =
      payload?.section?.name ||
      payload?.section ||
      firstSlot?.section?.name ||
      firstSlot?.section ||
      studentProfile?.section?.name ||
      studentProfile?.section ||
      '';
    return { className: clsName, sectionName: secName };
  }, [payload, weekly, studentProfile]);

  const todayKey = DAY_BY_INDEX[now.getDay()];
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const visibleDays = useMemo(
    () => (weekly.sunday?.length ? [...WORK_DAYS, 'sunday'] : WORK_DAYS),
    [weekly]
  );

  const activeDay =
    selectedDay || (visibleDays.includes(todayKey) ? todayKey : 'monday');

  const todayPeriods = useMemo(
    () => sortPeriods(weekly[todayKey] || []),
    [weekly, todayKey]
  );
  const activeDayPeriods = useMemo(
    () => sortPeriods(weekly[activeDay] || []),
    [weekly, activeDay]
  );

  const totalWeeklyPeriods = useMemo(
    () => visibleDays.reduce((acc, d) => acc + (weekly[d]?.length || 0), 0),
    [visibleDays, weekly]
  );

  const hasTimetable = totalWeeklyPeriods > 0;

  // Derive real period rows dynamically (never fabricate empty fixed periods)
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

  if (error && !payload) {
    return (
      <div className="card p-6 border border-amber-200/70 dark:border-amber-900/40 bg-amber-50/30 dark:bg-amber-950/10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 flex items-center justify-center text-xl shrink-0">
              <FiAlertCircle />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Class schedule unavailable
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                {error}
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" icon={FiRefreshCw} onClick={() => fetchTimetable()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <section className="space-y-5">
      {/* Compact stats row on full timetable page */}
      {!compactTodayOnly && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Class & Section"
            value={
              classMeta.className
                ? `${classMeta.className}${classMeta.sectionName ? ` (${classMeta.sectionName})` : ''}`
                : 'Your Cohort'
            }
            icon={FiLayers}
            color="primary"
            loading={loading}
          />
          <StatsCard
            title="Classes Today"
            value={todayPeriods.length}
            icon={FiCalendar}
            color="info"
            subtitle={todayPeriods.length > 0 ? `${completedCount} completed · ${remainingCount} left` : 'No periods today'}
            loading={loading}
          />
          <StatsCard
            title="Weekly Periods"
            value={totalWeeklyPeriods}
            icon={FiCheckCircle}
            color="success"
            subtitle="Across configured days"
            loading={loading}
          />
          <StatsCard
            title="Next Class"
            value={next ? next.startTime : '—'}
            subtitle={
              next
                ? `${getSubjectName(next)} · ${getTeacherName(next)}`
                : ongoing
                ? `In progress until ${ongoing.endTime}`
                : todayPeriods.length > 0
                ? 'Done for today'
                : 'No upcoming class'
            }
            icon={FiClock}
            color="warning"
            loading={loading}
          />
        </div>
      )}

      {/* Today's Classes */}
      <div className="card overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Today&rsquo;s Classes
              </h3>
              {(classMeta.className || classMeta.sectionName) && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-900/50">
                  {classMeta.className || 'Class'}
                  {classMeta.sectionName ? ` · Section ${classMeta.sectionName}` : ''}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{todayLabel}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={FiRefreshCw}
              loading={refreshing}
              onClick={() => fetchTimetable(true)}
            >
              Refresh
            </Button>
            {showViewFullButton && (
              <Link
                to="/student/timetable"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm"
              >
                <FiCalendar className="text-xs" />
                <span>View Full Timetable</span>
                <FiArrowRight className="text-xs" />
              </Link>
            )}
          </div>
        </div>

        {/* Live ongoing / next lesson indicator */}
        {!loading && (ongoing || next) && (
          <div
            className={`px-4 sm:px-5 py-3 border-b text-xs sm:text-sm flex flex-wrap items-center gap-x-2 gap-y-1 ${
              ongoing
                ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-200'
                : 'bg-indigo-50/70 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/40 text-indigo-800 dark:text-indigo-200'
            }`}
          >
            <FiPlayCircle className="shrink-0" />
            {ongoing ? (
              <span>
                <strong>Ongoing now:</strong> {getSubjectName(ongoing)} with{' '}
                {getTeacherName(ongoing)} until {ongoing.endTime}
                {next && (
                  <span className="opacity-80">
                    {' '}
                    — next: {getSubjectName(next)} at {next.startTime}
                  </span>
                )}
              </span>
            ) : (
              <span>
                <strong>Next class:</strong> {getSubjectName(next)} with {getTeacherName(next)} at{' '}
                {next.startTime}{' '}
                {toMinutes(next.startTime) !== null && (
                  <span className="opacity-80">
                    ({formatWait(toMinutes(next.startTime) - nowMin)})
                  </span>
                )}
              </span>
            )}
          </div>
        )}

        {loading ? (
          <ScheduleSkeleton />
        ) : todayPeriods.length === 0 ? (
          <EmptyScheduleBlock
            title="No classes scheduled for today."
            description={
              !hasTimetable
                ? 'Your class timetable has not been published by administration yet.'
                : 'There are no lessons scheduled for today. View the full weekly timetable for other days.'
            }
          />
        ) : (
          <DayLessonList
            periods={todayPeriods}
            nowMin={nowMin}
            classNameLabel={classMeta.className}
            sectionLabel={classMeta.sectionName}
          />
        )}
      </div>

      {/* Full Weekly Timetable */}
      {!compactTodayOnly && (
        <div className="card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Weekly Class Timetable
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {hasTimetable
                  ? `${totalWeeklyPeriods} scheduled ${totalWeeklyPeriods === 1 ? 'period' : 'periods'} across your week`
                  : 'Complete Monday–Saturday class schedule'}
              </p>
            </div>

            {hasTimetable && (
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

          {/* Desktop Weekly Grid */}
          {!loading && hasTimetable && weeklyMode === 'grid' && weeklyPeriodNumbers.length > 0 && (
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
                                    key={`${periodNum}-${day}-${idx}`}
                                    className="p-2.5 rounded-xl bg-white dark:bg-[#111827] border border-slate-200/90 dark:border-slate-800 shadow-2xs"
                                  >
                                    <p className="font-bold text-slate-900 dark:text-white truncate">
                                      {getSubjectName(slot)}
                                    </p>
                                    <p className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 truncate mt-0.5">
                                      {getTeacherName(slot)}
                                    </p>
                                    <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                                      <span>
                                        {slot.startTime && slot.endTime
                                          ? `${slot.startTime}–${slot.endTime}`
                                          : 'Scheduled'}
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

          {/* Day Tabs (Mobile always, Desktop when selected or empty) */}
          <div className={weeklyMode === 'grid' && hasTimetable ? 'md:hidden' : ''}>
            <div
              role="tablist"
              aria-label="Class schedule days"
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
            ) : !hasTimetable ? (
              <EmptyScheduleBlock
                icon={FiCalendar}
                title="Timetable Not Published"
                description="Your class schedule has not been finalized or published by administration."
              />
            ) : activeDayPeriods.length === 0 ? (
              <EmptyScheduleBlock
                title={`No classes on ${capitalize(activeDay)}`}
                description="No periods are scheduled for your class on this day."
              />
            ) : (
              <DayLessonList
                periods={activeDayPeriods}
                nowMin={activeDay === todayKey ? nowMin : null}
                classNameLabel={classMeta.className}
                sectionLabel={classMeta.sectionName}
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default StudentSchedule;
