import {
  Box,
  Card,
  CardBody,
  CardHeader,
  Grid,
  Heading,
  Progress,
  SimpleGrid,
  Stat,
  StatHelpText,
  StatLabel,
  StatNumber,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Colors,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import { useTranslation } from "next-i18next";
import { useMemo } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import { getLocaleDisplayName } from "src/lib/languages";
import { colors } from "src/styles/Theme/colors";
import { Stats as StatsType } from "src/types/Stat";

ChartJS.register(ArcElement, Tooltip, Colors, CategoryScale, BarElement, LinearScale, Legend);

type InsightsProps = {
  data: StatsType | undefined;
};

export const Insights = ({ data }: InsightsProps) => {
  const { t } = useTranslation("insights");
  const cardBg = useColorModeValue("white", "gray.700");
  const chartColor = useColorModeValue(colors.light.text, colors.dark.text);
  const accentColor = useColorModeValue("blue.500", "blue.300");

  const metrics = useMemo(() => {
    if (!data) return null;

    const { stats_by_name } = data;
    const roleStats = stats_by_name.human_messages_by_role?.stats;
    const treeStats = stats_by_name.message_trees_by_state?.stats;
    const langStats = stats_by_name.human_messages_by_lang?.stats;
    const tosStats = stats_by_name.users_accepted_tos?.stats;

    const totalMessages = roleStats ? (roleStats.prompter || 0) + (roleStats.assistant || 0) : 0;
    const totalTrees = treeStats ? Object.values(treeStats).reduce((sum: number, v: number) => sum + v, 0) : 0;
    const totalLanguages = langStats ? Object.keys(langStats).length : 0;
    const totalUsers = tosStats ? tosStats.count || 0 : 0;

    const readyForExport = treeStats?.ready_for_export || 0;
    const abortedLowGrade = treeStats?.aborted_low_grade || 0;
    const haltedByMod = treeStats?.halted_by_moderator || 0;
    const growing = treeStats?.growing || 0;
    const ranking = (treeStats?.ranking || 0) + (treeStats?.backlog_ranking || 0);
    const review = (treeStats?.initial_prompt_review || 0) + (treeStats?.prompt_lottery_waiting || 0);

    const completionRate = totalTrees > 0 ? Math.round((readyForExport / totalTrees) * 100) : 0;
    const qualityRate = totalTrees > 0 ? Math.round(((totalTrees - abortedLowGrade - haltedByMod) / totalTrees) * 100) : 0;

    // Top languages
    const sortedLangs = langStats
      ? Object.entries(langStats)
          .sort(([, a], [, b]) => (b as number) - (a as number))
          .slice(0, 5)
      : [];

    return {
      totalMessages,
      totalTrees,
      totalLanguages,
      totalUsers,
      readyForExport,
      abortedLowGrade,
      haltedByMod,
      growing,
      ranking,
      review,
      completionRate,
      qualityRate,
      sortedLangs,
      roleStats,
      treeStats,
    };
  }, [data]);

  if (!data || !metrics) {
    return null;
  }

  const pipelineData = {
    labels: [t("in_review"), t("growing"), t("in_ranking"), t("exported"), t("rejected")],
    datasets: [
      {
        label: t("message_trees"),
        data: [
          metrics.review,
          metrics.growing,
          metrics.ranking,
          metrics.readyForExport,
          metrics.abortedLowGrade + metrics.haltedByMod,
        ],
        backgroundColor: [
          "rgba(54, 162, 235, 0.7)",
          "rgba(255, 159, 64, 0.7)",
          "rgba(75, 192, 192, 0.7)",
          "rgba(153, 102, 255, 0.7)",
          "rgba(201, 203, 207, 0.7)",
        ],
      },
    ],
  };

  const topLangsData = {
    labels: metrics.sortedLangs.map(([lang]) => getLocaleDisplayName(lang)),
    datasets: [
      {
        data: metrics.sortedLangs.map(([, count]) => count),
        backgroundColor: [
          "rgba(54, 162, 235, 0.7)",
          "rgba(255, 99, 132, 0.7)",
          "rgba(255, 205, 86, 0.7)",
          "rgba(75, 192, 192, 0.7)",
          "rgba(153, 102, 255, 0.7)",
        ],
      },
    ],
  };

  const roleData = {
    labels: [t("prompter_messages"), t("assistant_messages")],
    datasets: [
      {
        data: [metrics.roleStats?.prompter || 0, metrics.roleStats?.assistant || 0],
        backgroundColor: ["rgba(54, 162, 235, 0.7)", "rgba(255, 159, 64, 0.7)"],
      },
    ],
  };

  return (
    <Grid gap={6}>
      <Heading size="lg">{t("insights")}</Heading>

      {/* Key Metrics */}
      <SimpleGrid columns={[1, 2, 4]} gap={4}>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>{t("total_messages")}</StatLabel>
              <StatNumber color={accentColor}>{metrics.totalMessages.toLocaleString()}</StatNumber>
              <StatHelpText>{t("human_contributions")}</StatHelpText>
            </Stat>
          </CardBody>
        </Card>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>{t("message_trees")}</StatLabel>
              <StatNumber color={accentColor}>{metrics.totalTrees.toLocaleString()}</StatNumber>
              <StatHelpText>{t("conversation_threads")}</StatHelpText>
            </Stat>
          </CardBody>
        </Card>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>{t("languages")}</StatLabel>
              <StatNumber color={accentColor}>{metrics.totalLanguages}</StatNumber>
              <StatHelpText>{t("language_diversity")}</StatHelpText>
            </Stat>
          </CardBody>
        </Card>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>{t("contributors")}</StatLabel>
              <StatNumber color={accentColor}>{metrics.totalUsers.toLocaleString()}</StatNumber>
              <StatHelpText>{t("registered_users")}</StatHelpText>
            </Stat>
          </CardBody>
        </Card>
      </SimpleGrid>

      {/* Quality & Completion Rates */}
      <SimpleGrid columns={[1, 1, 2]} gap={4}>
        <Card bg={cardBg}>
          <CardHeader>
            <Heading size="md">{t("completion_rate")}</Heading>
          </CardHeader>
          <CardBody>
            <Box mb={4}>
              <Text fontSize="3xl" fontWeight="bold" color={accentColor}>
                {metrics.completionRate}%
              </Text>
              <Text fontSize="sm" color="gray.500">
                {t("trees_exported")}
              </Text>
              <Progress
                value={metrics.completionRate}
                colorScheme="purple"
                size="lg"
                borderRadius="md"
                mt={3}
              />
            </Box>
            <Box>
              <Text fontSize="3xl" fontWeight="bold" color={accentColor}>
                {metrics.qualityRate}%
              </Text>
              <Text fontSize="sm" color="gray.500">
                {t("quality_rate_description")}
              </Text>
              <Progress
                value={metrics.qualityRate}
                colorScheme="green"
                size="lg"
                borderRadius="md"
                mt={3}
              />
            </Box>
          </CardBody>
        </Card>

        {/* Role Distribution */}
        <Card bg={cardBg}>
          <CardHeader>
            <Heading size="md">{t("role_distribution")}</Heading>
          </CardHeader>
          <CardBody>
            <Box h="250px">
              <Doughnut
                data={roleData}
                options={{
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: "bottom", labels: { color: chartColor } },
                  },
                }}
              />
            </Box>
          </CardBody>
        </Card>
      </SimpleGrid>

      {/* Pipeline & Top Languages */}
      <SimpleGrid columns={[1, 1, 2]} gap={4}>
        <Card bg={cardBg}>
          <CardHeader>
            <Heading size="md">{t("tree_pipeline")}</Heading>
          </CardHeader>
          <CardBody>
            <Box h="300px">
              <Bar
                data={pipelineData}
                options={{
                  maintainAspectRatio: false,
                  indexAxis: "y",
                  plugins: {
                    legend: { display: false },
                  },
                  scales: {
                    x: { ticks: { color: chartColor } },
                    y: { ticks: { color: chartColor } },
                  },
                }}
              />
            </Box>
          </CardBody>
        </Card>

        <Card bg={cardBg}>
          <CardHeader>
            <Heading size="md">{t("top_languages")}</Heading>
          </CardHeader>
          <CardBody>
            <Box h="300px">
              <Doughnut
                data={topLangsData}
                options={{
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: "bottom", labels: { color: chartColor } },
                  },
                }}
              />
            </Box>
          </CardBody>
        </Card>
      </SimpleGrid>
    </Grid>
  );
};
