import { NavLink } from "react-router";
import { getRandomImage } from "../../util/generateImage";
const PostCard = ({ post }) => {
  const { title, content, createdAt } = post;

  const formattedDate = new Date(createdAt).toLocaleDateString();

  return (
    <div className="max-w-140 bg-primary border border-border rounded-xl shadow-sm hover:shadow-md transition-shadow p-5">
      <div className="flex flex-col gap-4">
        <NavLink to={`/post/${post.postId || post._id}`} className="hover:cursor-pointer ">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="w-full sm:w-32 h-40 sm:h-32 bg-fuchsia-300 rounded-xl shrink-0 flex items-center justify-center">
              <img
                src={getRandomImage()}
                alt={title}
                className="w-full h-full object-cover rounded-xl"
              />
            </div>

            <div className="flex flex-col w-full">
              <div className="flex items-center gap-3 text-muted-text text-xs mb-2">
                <span className="bg-secondary px-2.5 py-0.5 rounded-full font-medium text-body-text">
                  {post.categoryId?.title ?? "Uncategorized"}
                </span>
                <hr className="grow border-border" />
                <span>{formattedDate}</span>
              </div>
              <div className="heading-card text-xl font-bold hover:text-brand transition-colors">
                {title.slice(0, 80)}
              </div>
            </div>
          </div>
        </NavLink>

        <div className="prose-text font-article text-sm md:text-base">
          <p>{content.slice(0, 200) + "..."}</p>
        </div>

        <div className="w-full flex justify-end">
          <NavLink to={`/post/${post.postId || post._id}`}>
            <button className="text-link hover:text-link-hover hover:cursor-pointer font-semibold">
              read more...
            </button>
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
