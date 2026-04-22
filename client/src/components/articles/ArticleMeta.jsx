import { Bookmark, Heart, MessageCircle } from "lucide-react";

const ArticleMeta = ({ article }) => (
  <div className="section-copy flex flex-wrap items-center gap-4 text-sm">
    <span>{article.author?.name}</span>
    <span>{new Date(article.publishedAt || article.createdAt).toLocaleDateString()}</span>
    <span className="inline-flex items-center gap-1">
      <Heart size={16} />
      {article.likesCount}
    </span>
    <span className="inline-flex items-center gap-1">
      <MessageCircle size={16} />
      {article.commentsCount}
    </span>
    <span className="inline-flex items-center gap-1">
      <Bookmark size={16} />
      {article.bookmarksCount}
    </span>
  </div>
);

export default ArticleMeta;
