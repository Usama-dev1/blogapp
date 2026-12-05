import { useEffect } from "react";
import { usePostHook } from "../hooks/usePostHook";
import PostCard from "../components/posts/PostCard";
import Pagination from "../components/common/Pagination";

const HomePage = () => {
  const {
    state: { posts, error, isLoading, pagination },
    getPosts,
  } = usePostHook();

  useEffect(() => {
    getPosts(1, 10);
  }, []);

  const handlePageChange = (newPage) => {
    getPosts(newPage, pagination.limit);
  };

  if (error) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center text-state-error">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/40">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <header className="mb-8 pb-6 border-b border-border">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-body-text">
            Latest Stories
          </h1>
          <p className="text-muted-text mt-2 text-base">
            Tutorials, guides, and thoughts from our community.
          </p>
        </header>

        {isLoading && posts.length === 0 ? (
          <div className="py-12 text-center text-muted-text">
            Loading posts...
          </div>
        ) : posts.length === 0 ? (
          <div className="py-12 text-center text-muted-text bg-primary rounded-xl border border-border">
            No posts published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {posts.map((p) => (
              <PostCard key={p._id} post={p} />
            ))}
          </div>
        )}

        <div className="w-full mt-10 flex justify-center">
          <Pagination
            page={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
            disabled={isLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default HomePage;
