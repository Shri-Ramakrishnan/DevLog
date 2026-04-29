import { useEffect } from "react";
import ArticleCard from "../components/articles/ArticleCard";
import EmptyState from "../components/common/EmptyState";
import { useArticleStore } from "../store/articleStore";

const BookmarksPage = () => {
  const savedArticles = useArticleStore((state) => state.savedArticles);
  const loadSavedArticles = useArticleStore((state) => state.loadSavedArticles);

  useEffect(() => {
    loadSavedArticles();
  }, [loadSavedArticles]);

  return (
    <div className="space-y-6">
      <div className="panel p-8">
        <p className="text-sm uppercase tracking-[0.35em] text-orange-300">Saved library</p>
        <h1 className="mt-3 font-heading text-5xl section-title">Your bookmarked reads</h1>
      </div>
      {savedArticles.length === 0 ? (
        <EmptyState
          title="No bookmarks yet"
          description="Save articles you want to revisit and your personal reading list will grow here."
        />
      ) : (
        savedArticles.map((article) => <ArticleCard key={article._id} article={article} />)
      )}
    </div>
  );
};

export default BookmarksPage;
