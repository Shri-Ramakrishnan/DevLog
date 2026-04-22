import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import ArticleCard from "../components/articles/ArticleCard";
import EmptyState from "../components/common/EmptyState";
import { useArticleStore } from "../store/articleStore";
import useDebounce from "../hooks/useDebounce";

const SearchPage = () => {
  const feed = useArticleStore((state) => state.feed);
  const loadFeed = useArticleStore((state) => state.loadFeed);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 350);

  useEffect(() => {
    loadFeed(debouncedQuery ? { search: debouncedQuery } : {});
  }, [debouncedQuery, loadFeed]);

  return (
    <div className="space-y-6">
      <div className="panel p-8">
        <p className="text-sm uppercase tracking-[0.35em] text-orange-300">Discovery</p>
        <h1 className="mt-3 font-heading text-5xl text-white">Search the knowledge graph</h1>
        <div className="mt-6 flex items-center gap-3 rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-3">
          <Search className="text-slate-400" size={18} />
          <input
            className="w-full bg-transparent text-sm text-white outline-none"
            placeholder="Search by title or tag"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </div>

      {feed.length === 0 ? (
        <EmptyState
          title="No matching stories"
          description="Try a broader keyword or switch to the latest feed to discover something new."
        />
      ) : (
        <div className="space-y-6">
          {feed.map((article) => (
            <ArticleCard key={article._id} article={article} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
