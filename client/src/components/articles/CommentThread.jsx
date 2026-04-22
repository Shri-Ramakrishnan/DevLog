import { MessageCircleMore, Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { useArticleStore } from "../../store/articleStore";

const CommentItem = ({ comment, replies, articleId, level = 0 }) => {
  const user = useAuthStore((state) => state.user);
  const addComment = useArticleStore((state) => state.addComment);
  const editComment = useArticleStore((state) => state.editComment);
  const removeComment = useArticleStore((state) => state.removeComment);
  const [replyText, setReplyText] = useState("");
  const [editText, setEditText] = useState(comment.content);
  const [isReplying, setIsReplying] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const canManage = user && (user._id === comment.author?._id || user.role === "admin");

  return (
    <div className={`rounded-3xl border border-white/10 bg-white/5 p-4 ${level > 0 ? "ml-6 mt-4" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium text-white">{comment.author?.name}</p>
          <p className="text-xs text-slate-400">
            @{comment.author?.username} · {new Date(comment.createdAt).toLocaleString()}
          </p>
        </div>
        {canManage ? (
          <div className="flex gap-2">
            <button type="button" className="btn-ghost" onClick={() => setIsEditing((value) => !value)}>
              <Pencil size={14} />
            </button>
            <button type="button" className="btn-ghost" onClick={() => removeComment(comment._id)}>
              <Trash2 size={14} />
            </button>
          </div>
        ) : null}
      </div>

      {isEditing ? (
        <div className="mt-4 space-y-3">
          <textarea
            className="input min-h-28"
            value={editText}
            onChange={(event) => setEditText(event.target.value)}
          />
          <div className="flex gap-3">
            <button
              type="button"
              className="btn-primary"
              onClick={async () => {
                await editComment(comment._id, { content: editText });
                setIsEditing(false);
              }}
            >
              Save
            </button>
            <button type="button" className="btn-secondary" onClick={() => setIsEditing(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-200">{comment.content}</p>
      )}

      {user ? (
        <div className="mt-4">
          <button type="button" className="btn-ghost" onClick={() => setIsReplying((value) => !value)}>
            <MessageCircleMore size={15} />
            <span className="ml-2">Reply</span>
          </button>
        </div>
      ) : null}

      {isReplying ? (
        <div className="mt-4 space-y-3">
          <textarea
            className="input min-h-24"
            value={replyText}
            onChange={(event) => setReplyText(event.target.value)}
            placeholder="Write a thoughtful reply..."
          />
          <div className="flex gap-3">
            <button
              type="button"
              className="btn-primary"
              onClick={async () => {
                if (!replyText.trim()) return;
                await addComment({ articleId, content: replyText, parentComment: comment._id });
                setReplyText("");
                setIsReplying(false);
              }}
            >
              Post reply
            </button>
            <button type="button" className="btn-secondary" onClick={() => setIsReplying(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {replies.map((reply) => (
        <CommentItem
          key={reply._id}
          comment={reply}
          replies={[]}
          articleId={articleId}
          level={level + 1}
        />
      ))}
    </div>
  );
};

const CommentThread = ({ comments = [], articleId }) => {
  const user = useAuthStore((state) => state.user);
  const addComment = useArticleStore((state) => state.addComment);
  const [newComment, setNewComment] = useState("");

  const groupedComments = useMemo(() => {
    const map = new Map();
    comments.forEach((comment) => {
      map.set(comment._id, { ...comment, replies: [] });
    });

    const roots = [];
    map.forEach((comment) => {
      if (comment.parentComment && map.has(comment.parentComment)) {
        map.get(comment.parentComment).replies.push(comment);
      } else {
        roots.push(comment);
      }
    });

    return roots;
  }, [comments]);

  return (
    <div className="space-y-5">
      <div className="panel p-6">
        <h3 className="font-heading text-3xl text-white">Discussion</h3>
        {user ? (
          <div className="mt-4 space-y-3">
            <textarea
              className="input min-h-32"
              value={newComment}
              onChange={(event) => setNewComment(event.target.value)}
              placeholder="Add to the conversation..."
            />
            <button
              type="button"
              className="btn-primary"
              onClick={async () => {
                if (!newComment.trim()) return;
                await addComment({ articleId, content: newComment });
                setNewComment("");
              }}
            >
              Post comment
            </button>
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-400">Log in to join the conversation.</p>
        )}
      </div>

      <div className="space-y-4">
        {groupedComments.map((comment) => (
          <CommentItem
            key={comment._id}
            comment={comment}
            replies={comment.replies}
            articleId={articleId}
          />
        ))}
      </div>
    </div>
  );
};

export default CommentThread;
