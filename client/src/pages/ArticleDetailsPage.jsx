import { Bookmark, Heart, PenSquare, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CommentThread from "../components/articles/CommentThread";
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
  const toggleLike = useArticleStore((state) => state.toggleLike);
  const toggleBookmark = useArticleStore((state) => state.toggleBookmark);
  const toggleFollowAuthor = useArticleStore((state) => state.toggleFollowAuthor);
  const [error, setError] = useState("");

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
        <h2 className="font-heading text-3xl text-white">Article unavailable</h2>
        <p className="mt-3 text-sm text-slate-300">{error || "This story could not be found."}</p>
      </div>
    );
  }

  const isOwner = user && currentArticle.author?._id === user._id;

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
              <span key={tag} className="rounded-full bg-orange-500/10 px-3 py-1 text-xs text-orange-200">
                #{tag}
              </span>
            ))}
          </div>

          <h1 className="font-heading text-5xl leading-tight text-white">{currentArticle.title}</h1>

          <div className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-white/5 p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <Link to={`/u/${currentArticle.author?.username}`} className="font-medium text-white">
                {currentArticle.author?.name}
              </Link>
              <p className="mt-1 text-sm text-slate-400">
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
            </div>
          </div>

          <div className="prose-devlog" dangerouslySetInnerHTML={{ __html: currentArticle.content }} />
        </div>
      </article>

      <CommentThread comments={comments} articleId={currentArticle._id} />
    </div>
  );
};

export default ArticleDetailsPage;
