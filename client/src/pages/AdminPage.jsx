import { useEffect, useState } from "react";
import {
  banUserRequest,
  deleteAnyArticleRequest,
  deleteAnyCommentRequest,
  fetchAdminDashboard,
} from "../api/adminApi";

const AdminPage = () => {
  const [data, setData] = useState({ users: [], articles: [], comments: [] });

  const load = async () => {
    const response = await fetchAdminDashboard();
    setData(response);
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div data-testid="admin-dashboard" className="panel p-8">
        <p className="text-sm uppercase tracking-[0.35em] text-orange-300">Moderation</p>
        <h1 className="mt-3 font-heading text-5xl section-title">Admin console</h1>
      </div>

      <section className="panel p-6">
        <h2 className="font-heading text-3xl section-title">Users</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm section-copy">
            <thead className="text-xs uppercase tracking-[0.2em] section-copy-muted">
              <tr>
                <th className="pb-3">User</th>
                <th className="pb-3">Email</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {data.users.map((user) => (
                <tr key={user._id} className="border-t" style={{ borderColor: "color-mix(in srgb, var(--border) 58%, transparent)" }}>
                  <td className="py-4">{user.name}</td>
                  <td className="py-4">{user.email}</td>
                  <td className="py-4">{user.role}</td>
                  <td className="py-4">{user.isBanned ? "Banned" : "Active"}</td>
                  <td className="py-4">
                    <button
                      type="button"
                      className="btn-secondary py-2"
                      onClick={async () => {
                        await banUserRequest(user._id, !user.isBanned);
                        load();
                      }}
                    >
                      {user.isBanned ? "Unban" : "Ban"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel p-6">
        <h2 className="font-heading text-3xl section-title">Articles</h2>
        <div className="mt-4 space-y-3">
          {data.articles.map((article) => (
            <div key={article._id} className="surface-subtle flex flex-col gap-3 rounded-2xl border p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-medium section-title">{article.title}</p>
                <p className="text-sm section-copy-muted">By {article.author?.name}</p>
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={async () => {
                  await deleteAnyArticleRequest(article._id);
                  load();
                }}
              >
                Delete article
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="panel p-6">
        <h2 className="font-heading text-3xl section-title">Comments</h2>
        <div className="mt-4 space-y-3">
          {data.comments.map((comment) => (
            <div key={comment._id} className="surface-subtle flex flex-col gap-3 rounded-2xl border p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm leading-7 section-copy">{comment.content}</p>
                <p className="mt-2 text-xs section-copy-muted">By {comment.author?.name}</p>
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={async () => {
                  await deleteAnyCommentRequest(comment._id);
                  load();
                }}
              >
                Delete comment
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminPage;
