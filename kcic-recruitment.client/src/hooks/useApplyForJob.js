import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useModal } from "../context/ModalContext";
import { openApplication, rememberPendingApplication } from "../lib/applyForJob";

/**
 * Opens (or reopens) the signed-in applicant's application for an advert and goes to it.
 * Signed-out visitors get the login dialog; the advert is remembered and its application opens once they sign in.
 * Returns the requisition being opened, so buttons can show progress.
 */
export default function useApplyForJob() {
  const navigate = useNavigate();
  const { openLogin } = useModal();
  const [applyingFor, setApplyingFor] = useState("");

  const apply = async ({ jobId, documentNo }) => {
    if (!documentNo) {
      toast.error("Missing Job Requisition Number. Cannot apply.");
      return;
    }
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user?.accessToken) {
      rememberPendingApplication({ jobId, documentNo });
      toast.info("Sign in or create an account to apply. Your application opens as soon as you sign in.");
      openLogin();
      return;
    }
    setApplyingFor(documentNo);
    try {
      const applicationNo = await openApplication(user.accessToken, { jobId, documentNo });
      toast.success("Your application is open. Complete each step and submit it before the advert closes.");
      navigate(`/app/application-details/${applicationNo}`);
    } catch (err) {
      toast.error(err.message || "An error occurred while applying.");
    } finally {
      setApplyingFor("");
    }
  };

  return { apply, applyingFor };
}
