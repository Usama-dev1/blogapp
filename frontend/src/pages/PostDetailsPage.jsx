import { useParams } from "react-router";
import PostDetails from "../components/posts/PostDetails";
import CommentSection from "../components/comments/CommentSection";

const PostDetailsPage = () => {
  const { id } = useParams();

  return (
    <div className="min-h-screen bg-secondary/40 py-6 px-4">
      <div className="max-w-3xl mx-auto">
        <PostDetails />
        <CommentSection postId={id} />
      </div>
    </div>
  );
};

export default PostDetailsPage;
