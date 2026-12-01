// Learn — interactive lessons from "how does the rook move" to rook endgames
// (roadmap #7). One page: the overview of all levels and courses, one course
// with its lessons (?course=…), or a lesson being played (?lesson=…).
// Progress is one server-side row per lesson (see server/src/learnProgress.ts).

import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { normalizeLanguage } from '../lib/languages';
import BetaBadge from '../components/BetaBadge';
import LessonPlayer, { LEARN_QUERY_KEY } from '../components/learn/LessonPlayer';
import { LEVEL_COLORS } from '../components/learn/LessonIcon';
import { loadCurriculum, loadLearnTexts, type Curriculum, type LessonRef } from '../learn/content';
import { levelOf, levelPiece } from '../learn/engine';
import type { CourseDef, LevelDef } from '../learn/types';
import {
  Button,
  Card,
  Grid,
  Heading,
  HeroBanner,
  LearnAllDoneBadge,
  LearnCourseHeader,
  LearnCourseTile,
  LearnHeroProgressCard,
  LearnLessonRow,
  LearnLevelHeader,
  MotionBox,
  Page,
  Stack,
  Text,
} from '../components/ui';

export interface LessonProgress {
  lesson_id: string;
  step: number;
  flawed: number;
  stars: number;
  completed_at: string | null;
  updated_at: string;
}

export const fetchLearnProgress = () => api.get<{ lessons: LessonProgress[] }>('/api/learn');

/** Curriculum + lesson texts in the current language, loaded on demand. */
export function useLearnContent(): { cur: Curriculum | null; failed: boolean } {
  const { i18n } = useTranslation();
  const lang = normalizeLanguage(i18n.language);
  const [cur, setCur] = useState<Curriculum | null>(null);
  const [textsFor, setTextsFor] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    loadCurriculum().then(setCur).catch(() => setFailed(true));
  }, []);
  useEffect(() => {
    let live = true;
    loadLearnTexts(lang)
      .then(() => {
        if (live) setTextsFor(lang);
      })
      .catch(() => setFailed(true));
    return () => {
      live = false;
    };
  }, [lang]);
  return { cur: cur && textsFor === lang ? cur : null, failed };
}

/** The lesson to suggest: one you're in the middle of, else the first one
 *  you haven't finished yet. */
export function suggestedLesson(cur: Curriculum, progress: Map<string, LessonProgress>): LessonRef | null {
  const started = [...progress.values()]
    .filter((p) => p.step > 0 && cur.byId.has(p.lesson_id))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0];
  if (started) return cur.byId.get(started.lesson_id)!;
  return cur.lessons.find((r) => !progress.get(r.lesson.id)?.completed_at) ?? null;
}

export default function Learn() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const lessonId = params.get('lesson');
  const courseId = params.get('course');
  const { cur, failed } = useLearnContent();
  const { data, isLoading, isError } = useQuery({ queryKey: LEARN_QUERY_KEY, queryFn: fetchLearnProgress });

  const progress = useMemo(() => new Map((data?.lessons ?? []).map((r) => [r.lesson_id, r])), [data]);
  const totalStars = useMemo(
    () => (cur ? [...progress.values()].filter((p) => cur.byId.has(p.lesson_id)).reduce((s, p) => s + p.stars, 0) : 0),
    [cur, progress],
  );

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [lessonId, courseId]);

  if (failed || isError) return <Card padding="empty" emptyMistake>{t('learn.loadError')}</Card>;
  if (!cur || isLoading) return <Card padding="empty" emptyMessage>{t('common.loading')}</Card>;

  const openLesson = (id: string) => setParams({ lesson: id });
  const openCourse = (id: string) => setParams({ course: id });

  const ref = lessonId ? cur.byId.get(lessonId) : undefined;
  if (ref) {
    const row = progress.get(ref.lesson.id);
    const resume =
      row && row.step > 0 && row.step < ref.lesson.steps.length
        ? { step: row.step, flawed: row.flawed }
        : { step: 0, flawed: 0 };
    return (
      <LessonPlayer
        key={ref.lesson.id}
        refInfo={ref}
        resume={resume}
        bestStars={row?.stars ?? 0}
        totalStars={totalStars}
        next={cur.lessons[ref.order + 1] ?? null}
        onOpenLesson={openLesson}
        onExit={() => openCourse(ref.course.id)}
      />
    );
  }

  const course = courseId ? cur.courseById.get(courseId) : undefined;
  if (course) {
    return (
      <CourseView
        course={course.course}
        level={course.level}
        cur={cur}
        progress={progress}
        onOpen={openLesson}
        onBack={() => setParams({})}
      />
    );
  }

  return (
    <Overview
      cur={cur}
      progress={progress}
      totalStars={totalStars}
      onOpenLesson={openLesson}
      onOpenCourse={openCourse}
    />
  );
}

function courseStats(course: CourseDef, progress: Map<string, LessonProgress>) {
  const done = course.lessons.filter((l) => progress.get(l.id)?.completed_at).length;
  const stars = course.lessons.reduce((s, l) => s + (progress.get(l.id)?.stars ?? 0), 0);
  return { done, total: course.lessons.length, stars, maxStars: course.lessons.length * 3 };
}

function Overview({
  cur,
  progress,
  totalStars,
  onOpenLesson,
  onOpenCourse,
}: {
  cur: Curriculum;
  progress: Map<string, LessonProgress>;
  totalStars: number;
  onOpenLesson: (id: string) => void;
  onOpenCourse: (id: string) => void;
}) {
  const { t } = useTranslation();
  const { t: tl } = useTranslation('learn');
  const lvl = levelOf(totalStars);
  const done = cur.lessons.filter((r) => progress.get(r.lesson.id)?.completed_at).length;
  const next = suggestedLesson(cur, progress);
  const nextRow = next ? progress.get(next.lesson.id) : undefined;
  const pct = ((totalStars - lvl.floor) / (lvl.next - lvl.floor)) * 100;

  return (
    <Page width="6xl" gap={6}>
      <HeroBanner padding="learn">
        <Grid cols="learn-hero" gap={6}>
          <Stack mode="block" minW0>
            <Heading level={1} size="2xl-3xl" icon="GraduationCap" iconSize="2xl" iconTone="gold-300" gap="2.5">
              {' '}
              {t('learn.title')}
              <BetaBadge tone="hero" />
            </Heading>
            <Text size="sm" leading="relaxed" tone="white-75" maxWidth="xl" topMargin="2">
              {t('learn.subtitle')}
            </Text>
            {next && (
              <Button
                variant="learn-cta"
                topMargin={5}
                icon="Play"
                iconFilled="current"
                iconRight="ArrowRight"
                iconRightSize="sm"
                iconRightNudge
                onClick={() => onOpenLesson(next.lesson.id)}
              >
                {nextRow && nextRow.step > 0 ? t('learn.resumeLesson') : done ? t('learn.nextUp') : t('learn.startHere')}:{' '}
                {tl(`${next.lesson.id}.title`)}
              </Button>
            )}
            {!next && <LearnAllDoneBadge label={t('learn.allDone')} />}
          </Stack>

          <LearnHeroProgressCard
            piece={levelPiece(lvl.level)}
            yourLevelLabel={t('learn.yourLevel')}
            levelLabel={t('learn.level', { n: lvl.level })}
            totalStars={totalStars}
            doneLabel={t('learn.lessonsDone', { done, total: cur.lessons.length })}
            pct={pct}
            toNextLevelLabel={t('learn.toNextLevel', { count: lvl.next - totalStars, n: lvl.level + 1 })}
            starsExplainedLabel={t('learn.starsExplained')}
          />
        </Grid>
      </HeroBanner>

      {cur.levels
        .filter((level) => level.courses.length > 0)
        .map((level, li) => (
          <LevelSection key={level.id} level={level} index={li} progress={progress} onOpenCourse={onOpenCourse} />
        ))}
    </Page>
  );
}

function LevelSection({
  level,
  index,
  progress,
  onOpenCourse,
}: {
  level: LevelDef;
  index: number;
  progress: Map<string, LessonProgress>;
  onOpenCourse: (id: string) => void;
}) {
  const { t } = useTranslation();
  const { t: tl } = useTranslation('learn');
  const color = LEVEL_COLORS[level.id];
  const lessons = level.courses.flatMap((c) => c.lessons);
  const done = lessons.filter((l) => progress.get(l.id)?.completed_at).length;

  return (
    <MotionBox as="section" preset="tile-stagger" index={index}>
      <LearnLevelHeader
        colorSolid={color.solid}
        title={t(`learn.levels.${level.id}.title`)}
        description={t(`learn.levels.${level.id}.desc`)}
        doneLabel={t('learn.lessonsDone', { done, total: lessons.length })}
      />
      <Grid cols="1-sm-2-lg-3" gap={3}>
        {level.courses.map((course) => {
          const s = courseStats(course, progress);
          return (
            <LearnCourseTile
              key={course.id}
              icon={course.icon}
              level={level.id}
              colorSolid={color.solid}
              title={tl(`courses.${course.id}.title`)}
              description={tl(`courses.${course.id}.desc`)}
              done={s.done}
              total={s.total}
              stars={s.stars}
              maxStars={s.maxStars}
              doneLabel={t('learn.lessonsDone', { done: s.done, total: s.total })}
              onClick={() => onOpenCourse(course.id)}
            />
          );
        })}
      </Grid>
    </MotionBox>
  );
}

function CourseView({
  course,
  level,
  cur,
  progress,
  onOpen,
  onBack,
}: {
  course: CourseDef;
  level: LevelDef;
  cur: Curriculum;
  progress: Map<string, LessonProgress>;
  onOpen: (id: string) => void;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  const { t: tl } = useTranslation('learn');
  const s = courseStats(course, progress);
  const color = LEVEL_COLORS[level.id];
  const suggested = suggestedLesson(cur, progress);
  const nextId =
    suggested && suggested.course.id === course.id
      ? suggested.lesson.id
      : course.lessons.find((l) => !progress.get(l.id)?.completed_at)?.id;

  return (
    <Page width="3xl" gap={4}>
      <Button variant="back-subtle" icon="ArrowLeft" onClick={onBack}>
        {' '}
        {t('learn.allCourses')}
      </Button>

      <LearnCourseHeader
        icon={course.icon}
        level={level.id}
        colorSolid={color.solid}
        colorText={color.text}
        levelTitle={t(`learn.levels.${level.id}.title`)}
        title={tl(`courses.${course.id}.title`)}
        description={tl(`courses.${course.id}.desc`)}
        done={s.done}
        total={s.total}
        stars={s.stars}
        maxStars={s.maxStars}
      />

      <Stack as="ol" mode="space" gap={2}>
        {course.lessons.map((lesson, i) => {
          const row = progress.get(lesson.id);
          const complete = !!row?.completed_at;
          const inProgress = !!row && row.step > 0;
          const isNext = lesson.id === nextId;
          const tasks = lesson.steps.filter((st) => st.type !== 'info').length;
          return (
            <LearnLessonRow
              key={lesson.id}
              index={i}
              icon={lesson.icon}
              level={level.id}
              title={tl(`${lesson.id}.title`)}
              description={tl(`${lesson.id}.desc`)}
              tasksLabel={t('learn.tasks', { count: tasks })}
              atStepLabel={
                inProgress
                  ? t('learn.atStep', {
                      n: Math.min(row!.step, lesson.steps.length - 1) + 1,
                      total: lesson.steps.length,
                    })
                  : null
              }
              complete={complete}
              inProgress={inProgress}
              isNext={isNext}
              stars={row?.stars ?? 0}
              starsAriaLabel={t('learn.starsEarned', { n: row?.stars ?? 0 })}
              actionLabel={inProgress ? t('learn.resume') : complete ? t('learn.repeat') : t('learn.start')}
              onClick={() => onOpen(lesson.id)}
            />
          );
        })}
      </Stack>
    </Page>
  );
}
