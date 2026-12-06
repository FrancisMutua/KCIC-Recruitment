import { useParams } from "react-router-dom";
import ApplicationWizard from "../../components/application/ApplicationWizard";

const ApplicationDetails = () => {
  const { applicationNo } = useParams();
  return <ApplicationWizard key={applicationNo} applicationNo={applicationNo} />;
};

export default ApplicationDetails;
