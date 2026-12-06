import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { IconLoader2 } from "@tabler/icons-react";
import ApplicationWizard from "../../components/application/ApplicationWizard";
import BasicProfileForm from "./BasicProfileForm";
import { apiFetch, readJson } from "../../lib/http";

/**
 * The applicant's profile: sections 2–11 of the KCIC form, edited with the application wizard against
 * the profile's own number. Falls back to the basic form when Business Central does not return one.
 */
const ProfileUpdate = () => {
  const navigate = useNavigate();
  const [profileNo, setProfileNo] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user?.accessToken) {
      navigate("/");
      return;
    }
    let active = true;
    apiFetch("/api/auth/profile", { headers: { Authorization: `Bearer ${user.accessToken}` } })
      .then(readJson)
      .then((result) => {
        if (!result.success) throw new Error(result.message || result.Message);
        if (active) setProfileNo(result.data?.ProfileNo || "");
      })
      .catch((error) => {
        toast.error(error.message || "Failed to fetch profile details.");
        if (active) setProfileNo("");
      });
    return () => { active = false; };
  }, [navigate]);

  if (profileNo === null) {
    return <div className="flex h-screen items-center justify-center"><IconLoader2 className="animate-spin text-brand-green-600" size={40} /></div>;
  }
  return profileNo ? <ApplicationWizard applicationNo={profileNo} mode="profile" /> : <BasicProfileForm />;
};

export default ProfileUpdate;
