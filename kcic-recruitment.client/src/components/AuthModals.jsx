import { useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
  IconEye,
  IconEyeOff,
  IconId,
  IconLoader2,
  IconLock,
  IconMail,
  IconUser,
  IconX,
} from "@tabler/icons-react";
import logo from "../assets/images/logo.png";
import { useModal } from "../context/ModalContext";
import { apiFetch, readJson } from "../lib/http";
import { openApplication, takePendingApplication } from "../lib/applyForJob";

const AuthModals = () => {
  const {
    showModal,
    showLoginModal,
    showForgotPasswordModal,
    showCreateAccountModal,
    openLogin,
    openSignUp,
    openForgotPassword,
    closeModals,
  } = useModal();

  const [loading, setLoading] = useState(false);
  const [emailAddress, setEmailAddress] = useState("");
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const navigate = useNavigate();

  const handleSubmitCreateAccount = async function (e) {
    e.preventDefault();
    try {
      setLoading(true);

      // Check passwords
      if (password !== confirmPassword) {
        toast.error("Passwords do not match!");
        return;
      }

      // Create then account object
      const user = {
        emailAddress,
        firstName,
        middleName,
        lastName,
        idNumber,
        password,
      };
      const response = await apiFetch("/api/auth/createaccount", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });
      const result = await readJson(response);
      if (result.success === false) throw new Error(result.message);
      toast.success(result.message);
      openLogin();
      setEmailAddress("");
      setFirstName("");
      setMiddleName("");
      setLastName("");
      setIdNumber("");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async function (e) {
    e.preventDefault();
    try {
      setLoading(true);

      const user = { username: emailAddress, password };

      const response = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });

      const result = await readJson(response);

      if (result.success === false) throw new Error(result.message);

      const token = result.data;
      const isProfileUpdated = token.isProfileUpdated;

      // Fetch user profile details
      const profileResponse = await apiFetch("/api/auth/profile", {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
        },
      });

      const profileResult = await profileResponse.json();

      localStorage.setItem("user", JSON.stringify(token));
      
      if (profileResult.success) {
        localStorage.setItem("userProfile", JSON.stringify(profileResult.data));
      }

      setEmailAddress("");
      setPassword("");

      closeModals();

      // Continue to the advert the applicant chose before signing in.
      const pending = takePendingApplication();
      if (pending) {
        try {
          const applicationNo = await openApplication(token.accessToken, pending);
          toast.success("Your application is open. Complete each step and submit it before the advert closes.");
          navigate(`/app/application-details/${applicationNo}`);
          return;
        } catch (applyError) {
          toast.error(applyError.message || "Could not open your application.");
        }
      }

      if (!isProfileUpdated) {
          navigate("/app/profile");
      } else {
          navigate("/app");
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitForgotPassword = async function (e) {
    e.preventDefault();
    try {
      setLoading(true);

      if (password !== confirmPassword) {
        toast.error("Passwords do not match. Please try again later!");
        return;
      }

      const user = { username: emailAddress, password };

      const response = await apiFetch("/api/auth/resetpassword", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(user),
      });

      const result = await readJson(response);

      if (result.success === false) throw new Error(result.message);

      toast.success(result.message);

      setEmailAddress("");
      setPassword("");
      setConfirmPassword("");
      openLogin();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {showModal && (
        <div
          className="fixed top-0 left-0 w-full min-h-screen bg-slate-900/50 backdrop-blur-sm overflow-y-scroll z-50"
          onClick={closeModals}
        ></div>
      )}

      {/* Login functionality */}
      {showLoginModal && (
        <div className="z-50 fixed top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] max-h-[92vh] max-w-[calc(100vw-2rem)] overflow-y-auto bg-white px-4 pb-4 pt-6 rounded-2xl w-[24rem] shadow-2xl ring-1 ring-slate-900/5">
          <IconX
            className="cursor-pointer absolute right-4 top-4 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            onClick={closeModals}
          />
          <figure className="flex justify-center items-center">
            <img src={logo} alt="Kenya Climate Innovation Center logo" className="h-12 w-auto" />
          </figure>
          <h2 className="mb-4 mt-4 text-center text-2xl font-bold text-slate-900">
            Login
          </h2>
          <form className="flex flex-col gap-5 px-4 pb-4" onSubmit={handleLogin}>
            <div>
              <label
                htmlFor="email-address"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Email Address
              </label>
              <div className="relative">
                <IconMail
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                  size={20}
                />
                <input
                  type="text"
                  id="email-address"
                  className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm"
                  placeholder="Email Address"
                  required
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <IconLock
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                  size={20}
                />
                <input
                  type={showLoginPassword ? "text" : "password"}
                  id="password"
                  className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm"
                  placeholder="Password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400 hover:text-brand-green-600 transition-colors"
                  onClick={() => setShowLoginPassword((current) => !current)}
                  aria-label={showLoginPassword ? "Hide password" : "Show password"}
                >
                  {showLoginPassword ? (
                    <IconEyeOff size={20} />
                  ) : (
                    <IconEye size={20} />
                  )}
                </button>
              </div>
            </div>
            <div>
              <button
                type="submit"
                className="w-full btn-primary rounded-lg py-3 text-sm"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex justify-center items-center gap-2">
                    <IconLoader2 className="animate-spin" size={20} /> Signing In
                  </span>
                ) : (
                  "Sign In"
                )}
              </button>
            </div>
          </form>
          <div className="flex flex-col gap-2 items-center mt-2 text-sm text-slate-600">
            <p>
              Do not have an account?{" "}
              <button
                className="text-brand-green-600 font-semibold hover:underline"
                onClick={openSignUp}
              >
                Create an account
              </button>
            </p>
            <button
              className="text-brand-green-600 font-semibold hover:underline"
              onClick={openForgotPassword}
            >
              Forgot Password?
            </button>
          </div>
        </div>
      )}

      {/* Forgot password functionality */}
      {showForgotPasswordModal && (
        <div className="z-50 fixed top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] max-h-[92vh] max-w-[calc(100vw-2rem)] overflow-y-auto bg-white px-4 pb-4 pt-6 rounded-2xl w-[24rem] shadow-2xl ring-1 ring-slate-900/5">
          <IconX
            className="cursor-pointer absolute right-4 top-4 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            onClick={closeModals}
          />
          <figure className="flex justify-center items-center">
            <img src={logo} alt="Kenya Climate Innovation Center logo" className="h-12 w-auto" />
          </figure>
          <h2 className="mb-4 mt-4 text-center text-2xl font-bold text-slate-900">
            Forgot Password
          </h2>
          <form
            className="flex flex-col gap-5 px-4 pb-4"
            onSubmit={handleSubmitForgotPassword}
          >
            <div>
              <label
                htmlFor="email-address"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Email Address
              </label>
              <div className="relative">
                <IconMail
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                  size={20}
                />
                <input
                  type="text"
                  id="email-address"
                  className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm"
                  placeholder="Email Address"
                  required
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                New Password
              </label>
              <div className="relative">
                <IconLock
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                  size={20}
                />
                <input
                  type="password"
                  id="password"
                  className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm"
                  placeholder="Password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="confirm-password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Confirm Password
              </label>
              <div className="relative">
                <IconLock
                  className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                  size={20}
                />
                <input
                  type="password"
                  id="confirm-password"
                  className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm"
                  placeholder="Confirm Password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
            <div>
              <button
                type="submit"
                className="w-full btn-primary rounded-lg py-3 text-sm"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex justify-center items-center gap-2">
                    <IconLoader2 className="animate-spin" size={20} /> Resetting
                    Password
                  </span>
                ) : (
                  "Reset Password"
                )}
              </button>
            </div>
          </form>
          <div className="flex flex-col gap-2 items-center mt-2 text-sm text-slate-600">
            <button
              className="text-brand-green-700 font-semibold hover:underline"
              onClick={openLogin}
            >
              Back to login
            </button>
          </div>
        </div>
      )}

      {/* Create account modal */}
      {showCreateAccountModal && (
        <div className="z-50 fixed top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] max-h-[92vh] max-w-[calc(100vw-2rem)] overflow-y-auto bg-white px-4 pb-4 pt-6 rounded-2xl w-[26rem] md:w-[50rem] shadow-2xl ring-1 ring-slate-900/5">
          <IconX
            className="cursor-pointer absolute right-4 top-4 rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            onClick={closeModals}
          />
          <figure className="flex justify-center items-center">
            <img src={logo} alt="Kenya Climate Innovation Center logo" className="h-12 w-auto" />
          </figure>
          <h2 className="mb-4 mt-4 text-center text-2xl font-bold text-slate-900">
            Create Account
          </h2>
          <form onSubmit={handleSubmitCreateAccount} className="px-4 pb-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="email-address"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Email Address
                </label>
                <div className="relative">
                  <IconMail
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                    size={20}
                  />
                  <input
                    type="text"
                    id="email-address"
                    className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm"
                    placeholder="Email Address"
                    required
                    value={emailAddress}
                    onChange={(e) => setEmailAddress(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="first-name"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  First Name
                </label>
                <div className="relative">
                  <IconUser
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                    size={20}
                  />
                  <input
                    type="text"
                    id="first-name"
                    className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm"
                    placeholder="First Name"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="middle-name"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Middle Name
                </label>
                <div className="relative">
                  <IconUser
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                    size={20}
                  />
                  <input
                    type="text"
                    id="middle-name"
                    className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm"
                    placeholder="Middle Name"
                    value={middleName}
                    onChange={(e) => setMiddleName(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="last-name"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Last Name
                </label>
                <div className="relative">
                  <IconUser
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                    size={20}
                  />
                  <input
                    type="text"
                    id="last-name"
                    className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm"
                    placeholder="Last Name"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="id-number"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Id Number
                </label>
                <div className="relative">
                  <IconId
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                    size={20}
                  />
                  <input
                    type="text"
                    id="id-number"
                    className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm"
                    placeholder="Id Number"
                    required
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <IconLock
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                    size={20}
                  />
                  <input
                    type="password"
                    id="password"
                    className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm"
                    placeholder="Password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <IconLock
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                    size={20}
                  />
                  <input
                    type="password"
                    id="confirm-password"
                    className="w-full border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm"
                    placeholder="Confirm Password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="mt-5">
              <button
                type="submit"
                className="w-full btn-primary rounded-lg py-3 text-sm"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex justify-center items-center gap-2">
                    <IconLoader2 className="animate-spin" size={20} /> Creating
                    Account
                  </span>
                ) : (
                  "Create Account"
                )}
              </button>
            </div>
          </form>
          <div className="flex flex-col gap-2 items-center mt-2 text-sm text-slate-600">
            <button
              className="text-brand-green-700 font-semibold hover:underline"
              onClick={openLogin}
            >
              Back to login
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AuthModals;
