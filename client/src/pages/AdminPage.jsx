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
        <h1 className="mt-3 font-heading text-5xl text-white">Admin console</h1>
      </div>

      <section className="panel p-6">
        <h2 className="font-heading text-3xl text-white">Users</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm text-slate-300">
            <thead className="text-xs uppercase tracking-[0.2em] text-slate-500">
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
                <tr key={user._id} className="border-t border-white/5">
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
        <h2 className="font-heading text-3xl text-white">Articles</h2>
        <div className="mt-4 space-y-3">
          {data.articles.map((article) => (
            <div key={article._id} className="flex flex-col gap-3 rounded-2xl border border-white/5 bg-white/5 p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-medium text-white">{article.title}</p>
                <p className="text-sm text-slate-400">By {article.author?.name}</p>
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
        <h2 className="font-heading text-3xl text-white">Comments</h2>
        <div className="mt-4 space-y-3">
          {data.comments.map((comment) => (
            <div key={comment._id} className="flex flex-col gap-3 rounded-2xl border border-white/5 bg-white/5 p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm leading-7 text-slate-200">{comment.content}</p>
                <p className="mt-2 text-xs text-slate-400">By {comment.author?.name}</p>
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
