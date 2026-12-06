import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useModal } from "../context/ModalContext";
import { apiFetch, readJson } from "../lib/http";

/**
 * Opens (or reopens) the signed-in applicant's application for an advert and goes to it.
 * Signed-out visitors get the login dialog. Returns the requisition being opened, so buttons can show progress.
 */
export default function useApplyForJob() {
  const navigate = useNavigate();
  const { openLogin } = useModal();
  const [applyingFor, setApplyingFor] = useState("");

  const apply = async ({ jobId, documentNo }) => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user?.accessToken) {
      toast.info("Sign in or create an account to apply.");
      openLogin();
      return;
    }
    if (!documentNo) {
      toast.error("Missing Job Requisition Number. Cannot apply.");
      return;
    }
    setApplyingFor(documentNo);
    try {
      const response = await apiFetch("/api/job/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.accessToken}` },
        body: JSON.stringify({ jobId, requisitionNo: documentNo }),
      });
      const result = await readJson(response);
      if (!result.success) throw new Error(result.message || "Could not open your application.");
      toast.success("Your application is open. Complete each step and submit it before the advert closes.");
      navigate(`/app/application-details/${result.data}`);
    } catch (err) {
      toast.error(err.message || "An error occurred while applying.");
    } finally {
      setApplyingFor("");
    }
  };

  return { apply, applyingFor };
}
