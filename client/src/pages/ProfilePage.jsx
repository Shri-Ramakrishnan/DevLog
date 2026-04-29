import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import ArticleCard from "../components/articles/ArticleCard";
import EmptyState from "../components/common/EmptyState";
import Modal from "../components/common/Modal";
import ProfileHeader from "../components/profile/ProfileHeader";
import ProfileTabs from "../components/profile/ProfileTabs";
import { fetchCurrentProfile, fetchProfile, updateProfileRequest } from "../api/profileApi";
import { toggleFollowRequest } from "../api/socialApi";
import { useAuthStore } from "../store/authStore";

const tabs = [
  { value: "articles", label: "Articles" },
  { value: "bookmarks", label: "Bookmarks" },
  { value: "following", label: "Following" },
];

const ProfilePage = () => {
  const { username } = useParams();
  const currentUser = useAuthStore((state) => state.user);
  const setSession = useAuthStore((state) => state.setSession);
  const accessToken = useAuthStore((state) => state.accessToken);
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState("articles");
  const [isEditing, setIsEditing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState({ name: "", bio: "", avatar: null });

  const isOwnProfile = currentUser?.username === username;

  useEffect(() => {
    const load = async () => {
      setLoadError("");

      try {
        if (isOwnProfile) {
          const response = await fetchCurrentProfile();
          setData(response);
          setForm({ name: response.profile.name, bio: response.profile.bio || "", avatar: null });
          return;
        }

        const response = await fetchProfile(username);
        setData(response);
      } catch (requestError) {
        setData(null);
        setLoadError(requestError.response?.data?.message || "Unable to load this profile right now.");
      }
    };

    load();
  }, [username, isOwnProfile]);

  const visibleItems = useMemo(() => {
    if (!data) return [];
    if (!isOwnProfile) return data.articles;
    if (activeTab === "articles") return data.articles;
    if (activeTab === "bookmarks") return data.bookmarks;
    return data.following;
  }, [activeTab, data, isOwnProfile]);

  if (loadError) {
    return <div className="panel p-8 text-rose-300">{loadError}</div>;
  }

  if (!data) {
    return <div className="panel p-8 section-copy">Loading profile...</div>;
  }

  return (
    <div className="space-y-6">
      <ProfileHeader
        profile={data.profile}
        canEdit={isOwnProfile}
        onEdit={() => setIsEditing(true)}
        onFollow={async () => {
          if (!data.profile?._id) return;
          const result = await toggleFollowRequest(data.profile._id);
          setData((current) => ({
            ...current,
            profile: {
              ...current.profile,
              isFollowing: result.following,
              followersCount: current.profile.followersCount + (result.following ? 1 : -1),
            },
          }));
        }}
      />

      {isOwnProfile ? <ProfileTabs activeTab={activeTab} onChange={setActiveTab} tabs={tabs} /> : null}

      {activeTab === "following" && isOwnProfile ? (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleItems.map((person) => (
            <div key={person._id} className="panel p-5">
              <p className="font-heading text-2xl text-[var(--text-primary)]">{person.name}</p>
              <p className="mt-2 text-sm accent-text">@{person.username}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {visibleItems.length === 0 ? (
            <EmptyState
              title="Nothing to show yet"
              description="This space fills up when articles are published, saved, or connections begin to grow."
            />
          ) : (
            visibleItems.map((article) => <ArticleCard key={article._id} article={article} />)
          )}
        </div>
      )}

      {isEditing ? (
        <Modal title="Edit profile" onClose={() => setIsEditing(false)}>
          <div className="space-y-4">
            <input
              className="input"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Name"
            />
            <textarea
              className="input min-h-28"
              value={form.bio}
              onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
              placeholder="Bio"
            />
            <input
              className="input"
              type="file"
              accept="image/*"
              onChange={(event) =>
                setForm((current) => ({ ...current, avatar: event.target.files?.[0] || null }))
              }
            />
            {error && (
              <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-4 text-red-100 dark:text-red-200">
                {error}
              </div>
            )}
            <button
              type="button"
              className="btn-primary"
              disabled={updating}
              onClick={async () => {
                setUpdating(true);
                setError(null);
                try {
                  const formData = new FormData();
                  formData.append("name", form.name);
                  formData.append("bio", form.bio);
                  if (form.avatar) {
                    formData.append("avatar", form.avatar);
                  }
                  const response = await updateProfileRequest(formData);
                  setData((current) => ({ ...current, profile: response.profile }));
                  setSession({ user: response.profile, accessToken });
                  setIsEditing(false);
                } catch (e) {
                  setError(e.response?.data?.message || e.message || "Update failed");
                } finally {
                  setUpdating(false);
                }
              }}
            >
              {updating ? "Saving..." : "Save profile"}
            </button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
};

export default ProfilePage;
