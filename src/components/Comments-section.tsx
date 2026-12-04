/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
"use client";

import { useState, useTransition, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChatCircleTextIcon,
  ThumbsUpIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import {
  addCommentAction,
  deleteCommentAction,
  toggleCommentLikeAction,
} from "@/actions/interactions";

export interface CommentUser {
  id: string;
  name: string;
  username: string | null;
  image: string | null;
}

export interface ReplyItem {
  id: string;
  content: string;
  createdAt: string;
  user: CommentUser;
  likeCount: number;
  likedByMe: boolean;
}

export interface CommentItem extends ReplyItem {
  replies: ReplyItem[];
}

interface CommentsSectionProps {
  videoId: string;
  comments: CommentItem[];
  currentUserId: string | null;
}

function CommentRow({
  item,
  videoId,
  currentUserId,
  isReply = false,
}: {
  item: CommentItem | ReplyItem;
  videoId: string;
  currentUserId: string | null;
  isReply?: boolean;
}) {
  const router = useRouter();
  const [liked, setLiked] = useState(item.likedByMe);
  const [likeCount, setLikeCount] = useState(item.likeCount);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isPending, startTransition] = useTransition();

  const channelHref = item.user.username ? `/@${item.user.username}` : "/";
  const isAuthor = currentUserId === item.user.id;

  function handleLike() {
    if (!currentUserId) {
      router.push("/login");
      return;
    }

    const prevLiked = liked;
    const prevCount = likeCount;
    setLiked(!prevLiked);
    setLikeCount(prevLiked ? prevCount - 1 : prevCount + 1);

    startTransition(async () => {
      const res = await toggleCommentLikeAction(item.id);
      if ("error" in res) {
        setLiked(prevLiked);
        setLikeCount(prevCount);
        return;
      }
      setLiked(res.liked);
      setLikeCount(res.likeCount);
    });
  }

  function handleReplySubmit(e: FormEvent) {
    e.preventDefault();
    if (!currentUserId) {
      router.push("/login");
      return;
    }
    if (!replyText.trim()) return;

    startTransition(async () => {
      const res = await addCommentAction(videoId, replyText, item.id);
      if ("success" in res) {
        setReplyText("");
        setReplyOpen(false);
        router.refresh();
      }
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const res = await deleteCommentAction(item.id);
      if ("success" in res) {
        router.refresh();
      }
    });
  }

  return (
    <div className={`flex items-start gap-3 ${isReply ? "mt-3" : ""}`}>
      <Link href={channelHref} className="shrink-0">
        {item.user.image ? (
          <Image
            src={item.user.image}
            alt={item.user.name}
            width={isReply ? 28 : 36}
            height={isReply ? 28 : 36}
            className={`${
              isReply ? "h-7 w-7" : "h-9 w-9"
            } rounded-full border border-zinc-800 object-cover`}
          />
        ) : (
          <span
            className={`${
              isReply ? "h-7 w-7 text-xs" : "h-9 w-9 text-sm"
            } flex items-center justify-center rounded-full bg-emerald-500 font-bold text-black`}
          >
            {item.user.name.charAt(0).toUpperCase()}
          </span>
        )}
      </Link>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <Link
            href={channelHref}
            className="text-xs font-semibold text-zinc-100 hover:text-emerald-400 transition-colors"
          >
            {item.user.username ? `@${item.user.username}` : item.user.name}
          </Link>
          <span className="text-[11px] text-zinc-500">{item.createdAt}</span>
        </div>

        <p className="mt-1 whitespace-pre-line text-sm text-zinc-200">
          {item.content}
        </p>

        <div className="mt-2 flex items-center gap-4">
          <button
            type="button"
            onClick={handleLike}
            disabled={isPending}
            className={`inline-flex items-center gap-1.5 text-xs transition-colors ${
              liked
                ? "font-semibold text-emerald-400"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <ThumbsUpIcon size={14} weight={liked ? "fill" : "regular"} />
            <span>{likeCount > 0 ? likeCount : ""}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!currentUserId) {
                router.push("/login");
                return;
              }
              setReplyOpen((prev) => !prev);
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <ChatCircleTextIcon size={14} />
            <span>Reply</span>
          </button>

          {isAuthor && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={isPending}
              className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-red-400 transition-colors"
            >
              <TrashIcon size={14} />
              <span>Delete</span>
            </button>
          )}
        </div>

        {replyOpen && (
          <form onSubmit={handleReplySubmit} className="mt-3 flex gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Reply to ${item.user.name}...`}
              className="flex-1 rounded-full border border-zinc-800 bg-black px-3.5 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setReplyOpen(false);
                setReplyText("");
              }}
              className="rounded-full px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending || !replyText.trim()}
              className="rounded-full bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-black hover:bg-emerald-400 disabled:opacity-40"
            >
              Reply
            </button>
          </form>
        )}

        {"replies" in item && item.replies.length > 0 && (
          <div className="mt-3 border-l border-zinc-800 pl-4">
            {item.replies.map((reply) => (
              <CommentRow
                key={reply.id}
                item={reply}
                videoId={videoId}
                currentUserId={currentUserId}
                isReply
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function CommentsSection({
  videoId,
  comments,
  currentUserId,
}: CommentsSectionProps) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();

  const totalCount = comments.reduce(
    (sum, c) => sum + 1 + c.replies.length,
    0,
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!currentUserId) {
      router.push("/login");
      return;
    }
    if (!content.trim()) return;

    startTransition(async () => {
      const res = await addCommentAction(videoId, content);
      if ("success" in res) {
        setContent("");
        router.refresh();
      }
    });
  }

  return (
    <section className="mt-6">
      <h2 className="text-base font-bold text-zinc-100">
        {totalCount} {totalCount === 1 ? "Comment" : "Comments"}
      </h2>

      {currentUserId ? (
        <form onSubmit={handleSubmit} className="mt-4 flex gap-3">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 rounded-full border border-zinc-800 bg-zinc-950 px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isPending || !content.trim()}
            className="rounded-full bg-white px-5 py-2 text-xs font-bold text-black hover:bg-zinc-200 disabled:opacity-40 transition-colors"
          >
            {isPending ? "Posting..." : "Comment"}
          </button>
        </form>
      ) : (
        <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-xs text-zinc-400">
          <Link
            href="/login"
            className="font-semibold text-emerald-400 hover:underline"
          >
            Sign in
          </Link>{" "}
          to like comments or join the discussion.
        </div>
      )}

      <div className="mt-6 space-y-6">
        {comments.length === 0 ? (
          <p className="text-xs text-zinc-500">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          comments.map((comment) => (
            <CommentRow
              key={comment.id}
              item={comment}
              videoId={videoId}
              currentUserId={currentUserId}
            />
          ))
        )}
      </div>
    </section>
  );
}