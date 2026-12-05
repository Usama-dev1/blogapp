import { useState } from "react";
import { Link } from "react-router";

const CommentInputCard = ({ loggedUser, onPost }) => {
  const [draft, setDraft] = useState("");

  if (!loggedUser) {
    return (
      <div className="w-full text-center py-4 text-sm text-muted-text">
        <Link to="/login" className="text-link hover:text-link-hover font-medium">
          Log in
        </Link>{" "}
        to join the discussion.
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col bg-secondary/50 border border-border rounded-xl p-4">
      <textarea
        rows="3"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="Write a thoughtful comment..."
        className="w-full bg-primary border border-border rounded-lg px-3.5 py-2.5 text-sm text-body-text placeholder:text-muted-text outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand resize-none transition-all"
      />
      <div className="mt-3 w-full flex justify-end">
        <button
          className="btn-primary btn-sm"
          disabled={!draft.trim()}
          onClick={() => {
            onPost?.(draft);
            setDraft("");
          }}
        >
          Post Comment
        </button>
      </div>
    </div>
  );
};

export default CommentInputCard;
