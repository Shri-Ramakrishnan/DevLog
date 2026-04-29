import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ArticleComposer from "../components/articles/ArticleComposer";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { useArticleStore } from "../store/articleStore";

const EditorPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const myArticles = useArticleStore((state) => state.myArticles);
  const loadMyArticles = useArticleStore((state) => state.loadMyArticles);
  const saveArticle = useArticleStore((state) => state.saveArticle);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [isLoadingArticle, setIsLoadingArticle] = useState(Boolean(id));

  useEffect(() => {
    const load = async () => {
      setError("");
      try {
        await loadMyArticles();
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Unable to load your articles.");
      } finally {
        setIsLoadingArticle(false);
      }
    };

    load();
  }, [loadMyArticles]);

  const initialArticle = useMemo(
    () => myArticles.find((article) => article._id === id) || null,
    [myArticles, id]
  );

  if (id && isLoadingArticle) {
    return <LoadingSpinner label="Loading your draft..." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.35em] text-orange-300">Writing Studio</p>
        <h1 className="mt-3 font-heading text-5xl section-title">
          {initialArticle ? "Refine your article" : "Start a new story"}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 section-copy">
          Build with drafts, publish when ready, and shape your long-form writing with a focused editor.
        </p>
        {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
      </div>

      <ArticleComposer
        initialArticle={initialArticle}
        isSaving={isSaving}
        onSubmit={async (formData) => {
          setIsSaving(true);
          setError("");
          try {
            const article = await saveArticle({ articleId: id, formData });
            navigate(`/article/${article.slug}`);
          } catch (requestError) {
            setError(requestError.response?.data?.message || "Unable to save the article.");
          } finally {
            setIsSaving(false);
          }
        }}
      />
    </div>
  );
};

export default EditorPage;
