"use client";

import {
  ChartBarIcon,
  ChatCircleTextIcon,
  CheckCircleIcon,
  CrownIcon,
  EyeIcon,
  PaperPlaneRightIcon,
  ShieldCheckIcon,
  SparkleIcon,
  ThumbsUpIcon,
  TrashIcon,
  UsersThreeIcon,
  VideoCameraIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useState, useTransition } from "react";
import {
  type AiAdminReport,
  adminDeleteCommentAction,
  askAiAnalystAction,
  generateAiAdminReportAction,
  setUserRoleAction,
} from "@/actions/admin";
import type { AdminAnalyticsSnapshot } from "@/lib/admin-analytics";
import { formatViews } from "@/lib/categories";
import { INPUT_LIMITS } from "@/lib/validation";

interface AdminDashboardClientProps {
  snapshot: AdminAnalyticsSnapshot;
  currentAdminId: string;
}

const PRESET_QUESTIONS = [
  "Which category drives the highest engagement and views?",
  "Who is our top performing creator and why?",
  "What content gaps should we encourage creators to fill?",
  "Summarize the mood and quality of recent comments.",
];

export function AdminDashboardClient({
  snapshot,
  currentAdminId,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const [report, setReport] = useState<AiAdminReport | null>(null);
  const [reportModel, setReportModel] = useState<string | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportPending, startReportTransition] = useTransition();

  const [question, setQuestion] = useState("");
  const [qaHistory, setQaHistory] = useState<
    { id: string; q: string; a: string; model: string }[]
  >([]);
  const [qaError, setQaError] = useState<string | null>(null);
  const [qaPending, startQaTransition] = useTransition();

  const [actionPending, startActionTransition] = useTransition();
  const [actionError, setActionError] = useState<string | null>(null);
  const [removedComments, setRemovedComments] = useState<Set<string>>(
    new Set(),
  );

  const maxDaily = Math.max(1, ...snapshot.dailyUploads.map((d) => d.count));
  const maxCatViews = Math.max(
    1,
    ...snapshot.categoryStats.map((c) => c.views || c.videos),
  );

  function handleGenerateReport() {
    setReportError(null);
    startReportTransition(async () => {
      const res = await generateAiAdminReportAction();
      if ("error" in res) {
        setReportError(res.error);
        return;
      }
      setReport(res.report);
      setReportModel(res.modelUsed);
    });
  }

  function submitQuestion(qText: string) {
    const trimmed = qText.trim();
    if (!trimmed) return;
    setQaError(null);
    setQuestion("");

    startQaTransition(async () => {
      const res = await askAiAnalystAction(trimmed);
      if ("error" in res) {
        setQaError(res.error);
        return;
      }
      setQaHistory((prev) => [
        {
          id: crypto.randomUUID(),
          q: trimmed,
          a: res.answer,
          model: res.modelUsed,
        },
        ...prev,
      ]);
    });
  }

  function handleQuestionForm(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    submitQuestion(question);
  }

  function handleRoleToggle(userId: string, currentRole: string) {
    setActionError(null);
    const nextRole = currentRole === "ADMIN" ? "USER" : "ADMIN";
    startActionTransition(async () => {
      const res = await setUserRoleAction(userId, nextRole);
      if ("error" in res && res.error) {
        setActionError(res.error);
        return;
      }
      router.refresh();
    });
  }

  function handleRemoveFlaggedComment(commentId: string) {
    setActionError(null);
    startActionTransition(async () => {
      const res = await adminDeleteCommentAction(commentId);
      if ("error" in res && res.error) {
        setActionError(res.error);
        return;
      }
      setRemovedComments((prev) => new Set(prev).add(commentId));
      router.refresh();
    });
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <ShieldCheckIcon size={24} weight="fill" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-white">
              Admin Platform Analytics
            </h1>
            <p className="text-xs text-zinc-400">
              Live Neon Postgres metrics + Gemini AI Intelligence
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGenerateReport}
          disabled={reportPending}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-bold text-black transition hover:bg-emerald-400 disabled:opacity-50"
        >
          <SparkleIcon size={16} weight="fill" />
          <span>
            {reportPending
              ? "Analyzing Platform..."
              : report
                ? "Regenerate AI Briefing"
                : "Generate AI Executive Report"}
          </span>
        </button>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-900/50 bg-red-950/40 px-4 py-3 text-xs text-red-300"
        >
          <div className="flex items-center gap-2">
            <WarningCircleIcon size={16} weight="bold" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-red-300 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Total Users</span>
            <UsersThreeIcon size={18} />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">
            {snapshot.kpis.totalUsers.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            {snapshot.kpis.totalSubscriptions} subscriptions
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Total Videos</span>
            <VideoCameraIcon size={18} />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">
            {snapshot.kpis.totalVideos.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Across {snapshot.categoryStats.length} categories
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Total Views</span>
            <EyeIcon size={18} />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-400">
            {formatViews(snapshot.kpis.totalViews)}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            {snapshot.kpis.totalViews.toLocaleString()} exact views
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Reactions</span>
            <ThumbsUpIcon size={18} />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">
            {snapshot.kpis.totalLikes.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            {snapshot.kpis.totalDislikes} dislikes
          </p>
        </div>

        <div className="col-span-2 rounded-xl border border-zinc-800 bg-zinc-950 p-4 lg:col-span-1">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Engagement Rate</span>
            <ChartBarIcon size={18} />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">
            {snapshot.kpis.engagementRate}%
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            {snapshot.kpis.totalComments} comments
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-emerald-500/25 bg-zinc-950 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SparkleIcon size={20} weight="fill" className="text-emerald-400" />
            <h2 className="text-base font-bold text-white">
              AI Executive Briefing &amp; Moderation
            </h2>
          </div>
          {reportModel && (
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
              Model: {reportModel}
            </span>
          )}
        </div>

        {reportError && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-900/50 bg-red-950/40 px-4 py-3 text-xs text-red-300">
            <WarningCircleIcon size={16} weight="bold" />
            <span>{reportError}</span>
          </div>
        )}

        {!report && !reportPending && (
          <p className="mt-3 text-sm text-zinc-400">
            Click{" "}
            <strong className="text-zinc-200">
              Generate AI Executive Report
            </strong>{" "}
            above to run Gemini over your live users, videos, views, categories,
            and recent comments for a health score, content gap analysis, and
            automated comment moderation.
          </p>
        )}

        {reportPending && (
          <div className="mt-4 animate-pulse space-y-3">
            <div className="h-4 w-3/4 rounded bg-zinc-800" />
            <div className="h-4 w-1/2 rounded bg-zinc-800" />
            <div className="grid grid-cols-1 gap-3 pt-2 md:grid-cols-3">
              <div className="h-24 rounded-xl bg-zinc-900" />
              <div className="h-24 rounded-xl bg-zinc-900" />
              <div className="h-24 rounded-xl bg-zinc-900" />
            </div>
          </div>
        )}

        {report && !reportPending && (
          <div className="mt-5 space-y-6">
            <div className="flex flex-col gap-4 rounded-xl border border-zinc-800 bg-black p-4 sm:flex-row sm:items-center">
              <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/10">
                <span className="text-2xl font-extrabold text-emerald-400">
                  {report.healthScore}
                </span>
                <span className="text-[10px] font-semibold uppercase text-emerald-300/80">
                  Health
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Executive Summary
                </p>
                <p className="mt-1 text-sm leading-relaxed text-zinc-200">
                  {report.executiveSummary}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-zinc-800 bg-black p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Trending Insights
                </h3>
                <ul className="mt-2.5 space-y-2 text-sm text-zinc-300">
                  {report.trendingInsights.map((insight) => (
                    <li key={insight} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-black p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Content Gaps &amp; Opportunities
                </h3>
                <ul className="mt-2.5 space-y-2 text-sm text-zinc-300">
                  {report.contentGaps.map((gap) => (
                    <li key={gap} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span>{gap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {report.recommendations.map((rec) => (
                <div
                  key={rec.title}
                  className="rounded-xl border border-zinc-800 bg-black p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-white">
                      {rec.title}
                    </h4>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        rec.impact === "High"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-zinc-800 text-zinc-300"
                      }`}
                    >
                      {rec.impact} Impact
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                    {rec.action}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-zinc-800 bg-black p-4">
              <div className="flex items-center gap-2">
                <ChatCircleTextIcon size={16} className="text-zinc-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  AI Comment Moderation Scan
                </h3>
              </div>

              {report.moderationFlags.length === 0 ? (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400">
                  <CheckCircleIcon size={15} weight="fill" />
                  All scanned recent comments look healthy — no moderation flags
                  detected.
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {report.moderationFlags.map((flag) => {
                    const isRemoved = removedComments.has(flag.commentId);
                    return (
                      <div
                        key={flag.commentId}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-900/40 bg-red-950/20 px-3 py-2.5 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="font-bold text-zinc-200">
                            {flag.author}
                          </span>{" "}
                          <span className="rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-red-300">
                            {flag.severity}
                          </span>
                          <p className="mt-1 text-zinc-300">
                            &ldquo;{flag.excerpt}&rdquo;
                          </p>
                          <p className="text-zinc-400">Reason: {flag.reason}</p>
                        </div>

                        {isRemoved ? (
                          <span className="text-xs font-semibold text-zinc-500">
                            Removed
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={actionPending}
                            onClick={() =>
                              handleRemoveFlaggedComment(flag.commentId)
                            }
                            className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-500 disabled:opacity-50"
                          >
                            <TrashIcon size={14} />
                            Remove
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-white">
            Ask AI Platform Analyst
          </h2>
          <p className="text-xs text-zinc-400">
            Ask natural-language questions about your live Watchly database.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_QUESTIONS.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={qaPending}
              onClick={() => submitQuestion(preset)}
              className="rounded-full border border-zinc-800 bg-black px-3 py-1 text-xs text-zinc-300 transition hover:border-emerald-500/50 hover:text-emerald-300 disabled:opacity-50"
            >
              {preset}
            </button>
          ))}
        </div>

        <form onSubmit={handleQuestionForm} className="flex gap-2">
          <input
            type="text"
            maxLength={INPUT_LIMITS.AI_QUESTION_MAX}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask anything about views, creators, categories, or growth..."
            className="flex-1 rounded-full border border-zinc-800 bg-black px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={qaPending || !question.trim()}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-black transition hover:bg-zinc-200 disabled:opacity-40"
          >
            <PaperPlaneRightIcon size={15} weight="fill" />
            <span>{qaPending ? "Thinking..." : "Ask"}</span>
          </button>
        </form>

        {qaError && <p className="text-xs text-red-400">{qaError}</p>}

        {qaHistory.length > 0 && (
          <div className="space-y-3 pt-2">
            {qaHistory.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-zinc-800 bg-black p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-emerald-400">
                    Q: {item.q}
                  </p>
                  <span className="text-[10px] text-zinc-500">
                    {item.model}
                  </span>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-200">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
          <h2 className="text-sm font-bold text-white">
            Uploads (Last 7 Days)
          </h2>
          <div className="mt-6 flex h-44 items-end justify-between gap-3 px-2">
            {snapshot.dailyUploads.map((day) => {
              const heightPct = Math.max(
                8,
                Math.round((day.count / maxDaily) * 100),
              );
              return (
                <div
                  key={day.label}
                  className="flex flex-1 flex-col items-center gap-2"
                >
                  <span className="text-xs font-semibold text-zinc-300">
                    {day.count}
                  </span>
                  <div className="flex h-32 w-full items-end justify-center">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-10 rounded-t-lg bg-emerald-500/80 transition-all hover:bg-emerald-400"
                    />
                  </div>
                  <span className="text-[11px] text-zinc-500">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
          <h2 className="text-sm font-bold text-white">Category Performance</h2>
          {snapshot.categoryStats.length === 0 ? (
            <p className="mt-6 text-xs text-zinc-500">No video data yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {snapshot.categoryStats.slice(0, 6).map((cat) => {
                const metric = cat.views || cat.videos;
                const widthPct = Math.max(
                  6,
                  Math.round((metric / maxCatViews) * 100),
                );
                return (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-zinc-200">
                        {cat.category}
                      </span>
                      <span className="text-zinc-400">
                        {cat.videos} {cat.videos === 1 ? "video" : "videos"}{" "}
                        &bull; {formatViews(cat.views)} views &bull; {cat.likes}{" "}
                        likes
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-900">
                      <div
                        style={{ width: `${widthPct}%` }}
                        className="h-full rounded-full bg-emerald-500"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
          <div className="border-b border-zinc-800 px-5 py-3.5">
            <h2 className="text-sm font-bold text-white">
              Top Performing Videos
            </h2>
          </div>
          <div className="divide-y divide-zinc-800">
            {snapshot.topVideos.map((v) => (
              <Link
                key={v.id}
                href={`/watch/${v.id}`}
                className="flex items-center justify-between gap-3 px-5 py-3 text-xs transition hover:bg-zinc-900/60"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-zinc-100">
                    {v.title}
                  </p>
                  <p className="text-zinc-500">
                    {v.creator} &bull; {v.category}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold text-emerald-400">
                    {formatViews(v.views)} views
                  </p>
                  <p className="text-zinc-500">
                    {v.likes} likes &bull; {v.comments} comments
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
          <div className="border-b border-zinc-800 px-5 py-3.5">
            <h2 className="text-sm font-bold text-white">Top Creators</h2>
          </div>
          <div className="divide-y divide-zinc-800">
            {snapshot.topCreators.map((creator) => (
              <Link
                key={creator.id}
                href={creator.username ? `/@${creator.username}` : "/"}
                className="flex items-center justify-between gap-3 px-5 py-3 text-xs transition hover:bg-zinc-900/60"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-zinc-100">
                    {creator.name}
                  </p>
                  <p className="text-zinc-500">
                    {creator.username ? `@${creator.username} • ` : ""}
                    {creator.videos} {creator.videos === 1 ? "video" : "videos"}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-bold text-white">
                    {formatViews(creator.totalViews)} views
                  </p>
                  <p className="text-zinc-500">
                    {creator.subscribers}{" "}
                    {creator.subscribers === 1 ? "subscriber" : "subscribers"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
        <div className="border-b border-zinc-800 px-5 py-3.5">
          <h2 className="text-sm font-bold text-white">
            Users &amp; Role Management ({snapshot.users.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 bg-zinc-900/60 uppercase text-zinc-400">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Videos</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3 text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {snapshot.users.map((u) => {
                const isSelf = u.id === currentAdminId;
                const isAdmin = u.role === "ADMIN";
                return (
                  <tr key={u.id} className="hover:bg-zinc-900/40">
                    <td className="px-5 py-3 font-semibold text-zinc-100">
                      {u.name}{" "}
                      {u.username && (
                        <span className="font-normal text-zinc-500">
                          @{u.username}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-zinc-400">{u.email}</td>
                    <td className="px-5 py-3 text-zinc-300">{u.videosCount}</td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          isAdmin
                            ? "border border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                            : "border border-zinc-700 bg-zinc-900 text-zinc-400"
                        }`}
                      >
                        {isAdmin && <CrownIcon size={11} weight="fill" />}
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      {isSelf ? (
                        <span className="text-[11px] text-zinc-500">
                          Current Admin
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={actionPending}
                          onClick={() => handleRoleToggle(u.id, u.role)}
                          className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-[11px] font-semibold text-zinc-200 transition hover:border-emerald-500 hover:text-emerald-400 disabled:opacity-50"
                        >
                          {isAdmin ? "Demote to User" : "Promote to Admin"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
