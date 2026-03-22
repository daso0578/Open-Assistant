import Head from "next/head";
import { useTranslation } from "next-i18next";
import { Insights } from "src/components/Insights";
import { DashboardLayout } from "src/components/Layout";
import { get } from "src/lib/api";
import { Stats as StatsType } from "src/types/Stat";
export { getStaticProps } from "src/lib/defaultServerSideProps";
import useSWRImmutable from "swr/immutable";

const InsightsPage = () => {
  const { data } = useSWRImmutable<StatsType>("/api/stats/cached_stats", get);
  const { t } = useTranslation(["insights", "common"]);
  const title = `${t("insights")} - ${t("common:title")}`;

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content="Open Assistant Insights - Analytics and key metrics" />
      </Head>
      <Insights data={data} />
    </>
  );
};

InsightsPage.getLayout = DashboardLayout;

export default InsightsPage;
