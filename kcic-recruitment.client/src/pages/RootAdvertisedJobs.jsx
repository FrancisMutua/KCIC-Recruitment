import JobTable from "../components/JobTable";

const RootAdvertisedJobs = () => {
  return (
    <div className="min-h-screen bg-slate-50 px-3 py-5 sm:px-4 lg:px-6 md:py-8">
      <div className="mx-auto max-w-screen-2xl">
        <JobTable />
      </div>
    </div>
  );
};

export default RootAdvertisedJobs;
