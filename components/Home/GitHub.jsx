import { getGitHubData } from "@/cache/GitHubData";
import GitHubWrapper from "../Wrappers/GitHubWrapper";
import SectionBand from "@/components/Layout/SectionBand";

const GitHub = async () => {
  const data = await getGitHubData();

  return (
    <section
      id="activity" // For navbar link
      className="section-shell"
    >
      <SectionBand />
      <GitHubWrapper data={data} />
    </section>
  );
};

export default GitHub;
