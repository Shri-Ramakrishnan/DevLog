import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ArticleCard from "../components/articles/ArticleCard";
import EmptyState from "../components/common/EmptyState";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { useArticleStore } from "../store/articleStore";

const HomePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const feed = useArticleStore((state) => state.feed);
  const isLoading = useArticleStore((state) => state.isLoading);
  const loadFeed = useArticleStore((state) => state.loadFeed);
  const [tag, setTag] = useState(searchParams.get("tag") || "");
  const articles = Array.isArray(feed) ? feed : [];

  useEffect(() => {
    loadFeed(tag ? { tag } : {});
  }, [loadFeed, tag]);

  const availableTags = useMemo(() => {
    return [...new Set((articles ?? []).flatMap((article) => article?.tags || []))].slice(0, 12);
  }, [articles]);

  return (
    <div className="space-y-6">
      <section className="panel overflow-hidden p-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-orange-300">Engineering stories that stick</p>
            <h1 className="mt-5 font-heading text-5xl leading-tight text-white sm:text-6xl">
              A publishing home for builders, thinkers, and teams.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-300">
              Explore deep technical articles, thoughtful drafts, and social discovery built for people
              who care about craft.
            </p>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
            <h2 className="font-heading text-3xl text-white">Browse by tag</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setTag("");
                  setSearchParams({});
                }}
                className={`rounded-full px-4 py-2 text-sm ${tag === "" ? "bg-orange-500 text-white" : "bg-white/10 text-slate-200"}`}
              >
                All
              </button>
              {availableTags.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setTag(item);
                    setSearchParams({ tag: item });
                  }}
                  className={`rounded-full px-4 py-2 text-sm ${
                    tag === item ? "bg-orange-500 text-white" : "bg-white/10 text-slate-200"
                  }`}
                >
                  #{item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {isLoading ? <LoadingSpinner label="Loading fresh articles..." /> : null}

      {!isLoading && articles.length === 0 ? (
        <EmptyState
          title="No articles yet"
          description="Start by publishing your first story or loosen the tag filter to explore more content."
        />
      ) : null}

      <div className="space-y-6">
        {articles.map((article) => (
          <ArticleCard key={article._id} article={article} />
        ))}
      </div>
    </div>
  );
};

export default HomePage;
