import { useState } from "react";
import { useCategoryHook } from "../../../hooks/useCategoryHook";
import { usePostHook } from "../../../hooks/usePostHook";

const UserDashboardPostForm = () => {
  //set min length of title and content field in input form
  const TITLE_MIN = 10;
  const CONTENT_MIN = 20;
  //fetch backend categories
  const {
    state: { category },
  } = useCategoryHook();
  //from post hook fetch create post fn
  const { state, createPost } = usePostHook();
  const { isLoading, error } = state;

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  //define errors for fields
  const validate = () => {
    const errs = {};
    if (title.trim().length < TITLE_MIN)
      errs.title = `Title must be at least ${TITLE_MIN} characters`;
    if (content.trim().length < CONTENT_MIN)
      errs.content = `Content must be at least ${CONTENT_MIN} characters`;
    if (!categoryId) errs.categoryId = "Please select a category";
    return errs;
  };
  //reset from on post success
  const resetForm = () => {
    setTitle("");
    setContent("");
    setCategoryId("");
  };

  const handleCreatePost = async (e) => {
    if (!title || !content) return;

    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    await createPost({
      title: title.trim(),
      categoryId,
      content: content.trim(),
    });
    setFieldErrors({});
    resetForm();
  };
  //save the post as draft with draft as true
  const handleSaveDraft = async () => {
    if (!title || !content) return;
    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;
    await createPost({
      title: title.trim(),
      categoryId: categoryId || null,
      content: content.trim(),
      draft: true,
    });
    setFieldErrors(errs);

    resetForm();
  };

  return (
    <form className="w-full max-w-3xl mx-auto my-8 bg-primary border border-border rounded-2xl shadow-sm p-6 sm:p-8 flex flex-col gap-6">
      <div className="border-b border-border pb-4">
        <h2 className="text-2xl font-bold tracking-tight text-body-text">
          Write a New Post
        </h2>
        <p className="text-sm text-muted-text mt-1">
          Share your story or save it as a draft for later.
        </p>
      </div>

      {/* Input a Title */}
      <div className="w-full flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-semibold text-body-text">
          Post Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3.5 py-2.5 text-base bg-secondary/40 border border-border rounded-lg focus:bg-primary focus:ring-2 focus:ring-brand/30 focus:border-brand focus:outline-none transition-all"
          placeholder="Enter your title here..."
          required
        />
        {fieldErrors.title && (
          <span className="text-state-error text-xs">{fieldErrors.title}</span>
        )}
      </div>

      {/*Select a Category*/}
      <div className="w-full flex flex-col gap-1.5">
        <label htmlFor="cat" className="text-sm font-semibold text-body-text">
          Post Category
        </label>
        <select
          id="cat"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full sm:w-64 px-3.5 py-2.5 text-sm bg-secondary/40 border border-border rounded-lg focus:bg-primary focus:ring-2 focus:ring-brand/30 focus:border-brand focus:outline-none transition-all"
        >
          <option value="">Select Category</option>
          {category.map((c) => (
            <option key={c._id} value={c._id}>
              {c.title}
            </option>
          ))}
        </select>
        {fieldErrors.categoryId && (
          <span className="text-state-error text-xs">
            {fieldErrors.categoryId}
          </span>
        )}
      </div>

      {/* Input Field Content */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="content" className="text-lg font-semibold">
          Post Content:
        </label>
        <textarea
          id="content"
          name="content"
          rows="8"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full p-3 text-lg border border-border rounded-lg focus:ring-2 focus:ring-brand focus:outline-none"
          placeholder="Start writing your post..."
          required
        ></textarea>
        {fieldErrors.content && (
          <span className="text-state-error text-sm hover:text-state-error-hover">
            {fieldErrors.content}
          </span>
        )}
      </div>

      {/* Draft and Submit Button */}
      <div className="flex gap-4 mt-4 items-center">
        <button
          type="button"
          onClick={handleSaveDraft}
          disabled={isLoading}
          className="btn-secondary btn-md disabled:bg-gray-300"
        >
          Save Draft
        </button>
        <button
          type="button"
          onClick={handleCreatePost}
          disabled={isLoading}
          className="btn-primary btn-md disabled:bg-gray-300"
        >
          Publish Post
        </button>
      </div>

      {error && (
        <div className="w-full flex justify-center items-center">
          <span className="text-state-error text-sm hover:text-state-error-hover">
            {error}
          </span>
        </div>
      )}
    </form>
  );
};

export default UserDashboardPostForm;
