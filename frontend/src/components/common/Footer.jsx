const Footer = () => {
  return (
    <footer className="w-full bg-primary border-t border-border py-6">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center text-sm text-muted-text">
        © {new Date().getFullYear()} BlogApp · Created by Usama
      </div>
    </footer>
  );
};

export default Footer;
