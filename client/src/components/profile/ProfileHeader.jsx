const ProfileHeader = ({ profile, onFollow, canEdit = false, onEdit }) => (
  <div className="panel overflow-hidden">
    <div className="h-28 bg-gradient-to-r from-orange-500/30 via-blue-500/20 to-cyan-400/20" />
    <div className="px-6 pb-6">
      <div className="-mt-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="flex items-end gap-4">
          <img
            src={
              profile.avatar?.url ||
              "https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=300&q=80"
            }
            alt={profile.name}
            className="h-24 w-24 rounded-3xl border-4 border-[var(--bg-primary)] object-cover"
          />
          <div>
            <h1 className="font-heading text-4xl text-[var(--text-primary)]">{profile.name}</h1>
            <p className="mt-1 text-sm text-orange-200 dark:text-orange-300">@{profile.username}</p>
          </div>
        </div>

        {canEdit ? (
          <button type="button" className="btn-secondary" onClick={onEdit}>
            Edit profile
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={onFollow}>
            {profile.isFollowing ? "Following" : "Follow"}
          </button>
        )}
      </div>

      <p className="mt-5 max-w-3xl text-sm leading-7 text-[var(--text-secondary)]">{profile.bio || "No bio yet."}</p>

      <div className="mt-5 flex flex-wrap gap-3 text-sm text-[var(--text-secondary)]">
        <span>{profile.articlesCount} articles</span>
        <span>{profile.followersCount} followers</span>
        <span>{profile.followingCount} following</span>
      </div>
    </div>
  </div>
);

export default ProfileHeader;
