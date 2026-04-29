const ProfileTabs = ({ activeTab, onChange, tabs }) => (
  <div className="flex flex-wrap gap-3">
    {tabs.map((tab) => (
      <button
        key={tab.value}
        type="button"
        onClick={() => onChange(tab.value)}
        className={`rounded-full px-4 py-2 text-sm transition ${
          activeTab === tab.value
            ? "bg-orange-500 text-white"
            : "surface-chip"
        }`}
      >
        {tab.label}
      </button>
    ))}
  </div>
);

export default ProfileTabs;
