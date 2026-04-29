import { Link } from "react-router-dom";

const RightPanel = ({ trending = [] }) => (
  <aside className="hidden w-full max-w-[20rem] justify-self-end space-y-6 xl:block">
    <div className="panel p-5">
      <h3 className="font-heading text-2xl section-title">Trending right now</h3>
      <div className="mt-4 space-y-4">
        {trending.slice(0, 5).map((article, index) => (
          <Link
            key={article._id}
            to={`/article/${article.slug}`}
            className="surface-link"
          >
            <p className="accent-text text-xs uppercase tracking-[0.24em]">
              0{index + 1}
            </p>
            <p className="mt-2 font-heading text-xl section-title">{article.title}</p>
            <p className="mt-1 text-sm section-copy">{article.author?.name} · {article.likesCount} likes</p>
          </Link>
        ))}
      </div>
    </div>

    <div className="panel p-5">
      <h3 className="font-heading text-2xl section-title">What makes DevLog click</h3>
      <ul className="mt-4 space-y-3 text-sm leading-7 section-copy">
        <li>Rich drafts and polished publishing in one editor.</li>
        <li>Social discovery built around tags, follows, and saves.</li>
        <li>Thoughtful reading surfaces for writers and power readers alike.</li>
      </ul>
    </div>
  </aside>
);

export default RightPanel;
