import { Bookmark, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { useArticleStore } from "../../store/articleStore";
import ArticleMeta from "./ArticleMeta";

const ArticleCard = ({ article }) => {
  const user = useAuthStore((state) => state.user);
  const toggleLike = useArticleStore((state) => state.toggleLike);
  const toggleBookmark = useArticleStore((state) => state.toggleBookmark);

  return (
    <article data-testid="article-card" className="panel overflow-hidden">
      {article.coverImage?.url ? (
        <img src={article.coverImage.url} alt={article.title} className="h-56 w-full object-cover" />
      ) : null}
      <div className="space-y-4 p-6">
        <div className="flex flex-wrap gap-2">
          {article.tags?.map((tag) => (
            <span key={tag} className="tag-pill">
              #{tag}
            </span>
          ))}
        </div>
        <Link data-testid="article-card-link" to={`/article/${article.slug}`} className="block">
          <h2 className="font-heading text-4xl leading-tight section-title">{article.title}</h2>
          <p className="mt-3 text-sm leading-7 section-copy">{article.excerpt}</p>
        </Link>
        <ArticleMeta article={article} />
        <div className="flex items-center justify-between">
          <Link to={`/u/${article.author?.username}`} className="accent-text text-sm">
            Visit {article.author?.name}
          </Link>
          {user ? (
            <div className="flex gap-2">
              <button type="button" className="btn-ghost" onClick={() => toggleLike(article._id)}>
                <Heart size={16} className={article.isLiked ? "fill-orange-400 text-orange-400" : ""} />
              </button>
              <button type="button" className="btn-ghost" onClick={() => toggleBookmark(article._id)}>
                <Bookmark
                  size={16}
                  className={article.isBookmarked ? "fill-orange-400 text-orange-400" : ""}
                />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
};

export default ArticleCard;
