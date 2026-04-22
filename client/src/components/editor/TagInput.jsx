import { X } from "lucide-react";
import { useState } from "react";

const TagInput = ({ tags, onChange }) => {
  const [value, setValue] = useState("");

  const addTag = () => {
    const normalized = value.trim().toLowerCase();
    if (!normalized || tags.includes(normalized)) {
      setValue("");
      return;
    }

    onChange([...tags, normalized]);
    setValue("");
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="tag-pill inline-flex items-center gap-2 text-sm"
          >
            #{tag}
            <button type="button" onClick={() => onChange(tags.filter((item) => item !== tag))}>
              <X size={14} />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-3">
        <input
          data-testid="article-tag-input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addTag();
            }
          }}
          className="input"
          placeholder="Add a tag and press Enter"
        />
        <button data-testid="article-tag-add" type="button" className="btn-secondary" onClick={addTag}>
          Add tag
        </button>
      </div>
    </div>
  );
};

export default TagInput;
