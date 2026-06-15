import Head from "next/head";
import { useTranslation } from "next-i18next";
import { Usage } from "src/components/Usage";
import { DashboardLayout } from "src/components/Layout";
import { get } from "src/lib/api";
import { LeaderboardEntity, LeaderboardTimeFrame } from "src/types/Leaderboard";
export { getStaticProps } from "src/lib/defaultServerSideProps";
import useSWRImmutable from "swr/immutable";

const UsagePage = () => {
  const { data: stats } = useSWRImmutable<Partial<{ [time in LeaderboardTimeFrame]: LeaderboardEntity }>>(
    "/api/user_stats",
    get,
    { fallbackData: {} }
  );
  const { t } = useTranslation(["usage", "common"]);
  const title = `${t("usage")} - ${t("common:title")}`;

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content="Open Assistant Usage - Your personal activity and contribution stats" />
      </Head>
      <Usage stats={stats} />
    </>
  );
};

UsagePage.getLayout = DashboardLayout;

export default UsagePage;
