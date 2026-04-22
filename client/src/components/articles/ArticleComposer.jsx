import { useEffect, useState } from "react";
import RichTextEditor from "../editor/RichTextEditor";
import TagInput from "../editor/TagInput";

const ArticleComposer = ({ initialArticle, onSubmit, isSaving }) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("<p></p>");
  const [tags, setTags] = useState([]);
  const [status, setStatus] = useState("draft");
  const [coverImage, setCoverImage] = useState(null);
  const [coverImageUrl, setCoverImageUrl] = useState("");

  useEffect(() => {
    if (initialArticle) {
      setTitle(initialArticle.title || "");
      setContent(initialArticle.content || "<p></p>");
      setTags(initialArticle.tags || []);
      setStatus(initialArticle.status || "draft");
      setCoverImageUrl(initialArticle.coverImage?.url || "");
    }
  }, [initialArticle]);

  const handleSubmit = (nextStatus = status) => {
    if (!title.trim()) {
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("story", content);
    formData.append("status", nextStatus);
    formData.append("tags", JSON.stringify(tags));
    if (coverImageUrl.trim()) {
      formData.append("coverImageUrl", coverImageUrl.trim());
    }
    if (coverImage) {
      formData.append("coverImage", coverImage);
    }
    onSubmit(formData);
  };

  return (
    <div className="space-y-6">
      <div className="panel p-6">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="space-y-5">
            <div>
              <label className="field-label">Title</label>
              <input
                data-testid="article-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="input text-lg"
                placeholder="Write a headline with weight"
              />
            </div>

            <div>
              <label className="field-label">Story</label>
              <RichTextEditor content={content} onChange={setContent} />
            </div>
          </div>

          <div className="space-y-5">
            <div className="panel-soft p-4">
              <label className="field-label">Cover image</label>
              <input
                data-testid="article-cover-image"
                type="file"
                accept="image/*"
                className="input"
                onChange={(event) => setCoverImage(event.target.files?.[0] || null)}
              />
              <input
                className="input mt-3"
                placeholder="Or paste a cover image URL"
                value={coverImageUrl}
                onChange={(event) => setCoverImageUrl(event.target.value)}
              />
              {initialArticle?.coverImage?.url ? (
                <img
                  src={initialArticle.coverImage.url}
                  alt={initialArticle.title}
                  className="mt-4 h-40 w-full rounded-2xl object-cover"
                />
              ) : null}
            </div>

            <div className="panel-soft p-4">
              <label className="field-label">Tags</label>
              <TagInput tags={tags} onChange={setTags} />
            </div>

            <div className="panel-soft p-4">
              <label className="field-label">Publishing status</label>
              <select
                data-testid="article-status"
                className="input"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <div className="flex flex-col gap-3">
              <button
                data-testid="article-submit-primary"
                type="button"
                disabled={isSaving || !title.trim()}
                className="btn-primary"
                onClick={() => handleSubmit(status)}
              >
                {isSaving ? "Saving..." : status === "published" ? "Publish article" : "Save draft"}
              </button>
              <button
                data-testid="article-save-draft"
                type="button"
                disabled={isSaving || !title.trim()}
                className="btn-secondary"
                onClick={() => handleSubmit("draft")}
              >
                Save as draft
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArticleComposer;
