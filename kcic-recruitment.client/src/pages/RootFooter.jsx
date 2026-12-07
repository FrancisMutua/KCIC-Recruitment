import { Link } from "react-router-dom";

const RootFooter = () => {
  return (
    <footer className="mt-auto bg-gradient-primary text-white">
      <div className="mx-auto flex max-w-screen-2xl flex-col items-center justify-between gap-2 px-3 py-6 text-sm sm:flex-row sm:px-4 lg:px-6">
        <p className="text-white/90">
          Copyright Kenya Climate Innovation Center &copy; {new Date().getFullYear()}. All rights reserved.
        </p>
        <p className="text-white/70">
          Powered by{" "}
          <Link
            to="https://www.appkings.co.ke"
            target="_blank"
            className="font-semibold text-white underline-offset-2 hover:underline"
          >
            Appkings Solutions Limited
          </Link>
        </p>
      </div>
    </footer>
  );
};

export default RootFooter;
