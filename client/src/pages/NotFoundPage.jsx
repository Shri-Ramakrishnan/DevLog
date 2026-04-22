import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <div className="flex min-h-screen items-center justify-center px-4">
    <div className="panel max-w-xl p-10 text-center">
      <p className="text-sm uppercase tracking-[0.35em] text-orange-300">404</p>
      <h1 className="mt-4 font-heading text-5xl text-white">The page drifted away</h1>
      <p className="mt-4 text-sm leading-7 text-slate-300">
        The link you followed no longer points to a live DevLog page.
      </p>
      <Link to="/" className="btn-primary mt-6">
        Return home
      </Link>
    </div>
  </div>
);

export default NotFoundPage;
