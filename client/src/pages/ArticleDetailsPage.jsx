import { Bookmark, Heart, PenSquare, Trash2, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CommentThread from "../components/articles/CommentThread";
import ConfirmDialog from "../components/common/ConfirmDialog";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { useArticleStore } from "../store/articleStore";
import { useAuthStore } from "../store/authStore";

const ArticleDetailsPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const currentArticle = useArticleStore((state) => state.currentArticle);
  const comments = useArticleStore((state) => state.comments);
  const isLoading = useArticleStore((state) => state.isLoading);
  const loadArticle = useArticleStore((state) => state.loadArticle);
  const removeArticle = useArticleStore((state) => state.removeArticle);
  const toggleLike = useArticleStore((state) => state.toggleLike);
  const toggleBookmark = useArticleStore((state) => state.toggleBookmark);
  const toggleFollowAuthor = useArticleStore((state) => state.toggleFollowAuthor);
  const [error, setError] = useState("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadArticle(slug).catch((requestError) => {
      setError(requestError.response?.data?.message || "Unable to load article.");
    });
  }, [loadArticle, slug]);

  if (isLoading && !currentArticle) {
    return <LoadingSpinner label="Loading article..." />;
  }

  if (error || !currentArticle) {
    return (
      <div className="panel p-8">
        <h2 className="font-heading text-3xl section-title">Article unavailable</h2>
        <p className="mt-3 text-sm section-copy">{error || "This story could not be found."}</p>
      </div>
    );
  }

  const isOwner = user && currentArticle.author?._id === user._id;
  const canDelete = Boolean(user && (isOwner || user.role === "admin"));

  return (
    <div className="space-y-6">
      <article className="panel overflow-hidden">
        {currentArticle.coverImage?.url ? (
          <img
            src={currentArticle.coverImage.url}
            alt={currentArticle.title}
            className="h-[24rem] w-full object-cover"
          />
        ) : null}
        <div className="space-y-6 p-8">
          <div className="flex flex-wrap gap-2">
            {currentArticle.tags?.map((tag) => (
              <span key={tag} className="tag-pill">
                #{tag}
              </span>
            ))}
          </div>

          <h1 className="font-heading text-5xl leading-tight section-title">{currentArticle.title}</h1>

          <div className="surface-subtle flex flex-col gap-5 rounded-3xl border p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <Link to={`/u/${currentArticle.author?.username}`} className="font-medium section-title">
                {currentArticle.author?.name}
              </Link>
              <p className="mt-1 text-sm section-copy-muted">
                {new Date(currentArticle.publishedAt || currentArticle.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {user ? (
                <>
                  {!isOwner ? (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => toggleFollowAuthor(currentArticle.author._id)}
                    >
                      <UserPlus size={16} />
                      <span className="ml-2">
                        {currentArticle.isFollowingAuthor ? "Following" : "Follow author"}
                      </span>
                    </button>
                  ) : null}
                  <button type="button" className="btn-secondary" onClick={() => toggleLike(currentArticle._id)}>
                    <Heart
                      size={16}
                      className={currentArticle.isLiked ? "fill-orange-400 text-orange-400" : ""}
                    />
                    <span className="ml-2">{currentArticle.likesCount}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => toggleBookmark(currentArticle._id)}
                  >
                    <Bookmark
                      size={16}
                      className={currentArticle.isBookmarked ? "fill-orange-400 text-orange-400" : ""}
                    />
                    <span className="ml-2">Save</span>
                  </button>
                </>
              ) : null}

              {isOwner ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => navigate(`/editor/${currentArticle._id}`)}
                >
                  <PenSquare size={16} />
                  <span className="ml-2">Edit article</span>
                </button>
              ) : null}

              {canDelete ? (
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={isDeleting}
                  onClick={() => setIsDeleteDialogOpen(true)}
                >
                  <Trash2 size={16} />
                  <span className="ml-2">{isDeleting ? "Deleting..." : "Delete article"}</span>
                </button>
              ) : null}
            </div>
          </div>

          <div className="prose-devlog" dangerouslySetInnerHTML={{ __html: currentArticle.content }} />
        </div>
      </article>

      <CommentThread comments={comments} articleId={currentArticle._id} />

      {isDeleteDialogOpen ? (
        <ConfirmDialog
          title="Delete article"
          description="This will permanently remove the article and its related comments, likes, and bookmarks."
          confirmText={isDeleting ? "Deleting..." : "Delete article"}
          onClose={() => {
            if (!isDeleting) {
              setIsDeleteDialogOpen(false);
            }
          }}
          onConfirm={async () => {
            if (isDeleting) return;
            setIsDeleting(true);
            setError("");

            try {
              await removeArticle(currentArticle._id);
              navigate(user?.role === "admin" && !isOwner ? "/admin" : "/");
            } catch (requestError) {
              setError(requestError.response?.data?.message || "Unable to delete the article.");
              setIsDeleteDialogOpen(false);
            } finally {
              setIsDeleting(false);
            }
          }}
        />
      ) : null}
    </div>
  );
};

export default ArticleDetailsPage;
