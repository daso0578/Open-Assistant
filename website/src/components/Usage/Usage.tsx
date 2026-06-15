import {
  Box,
  Card,
  CardBody,
  CardHeader,
  Grid,
  Heading,
  Icon,
  Progress,
  SimpleGrid,
  Stat,
  StatHelpText,
  StatLabel,
  StatNumber,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Colors,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import { Activity, Calendar, Clock, Flame, Trophy } from "lucide-react";
import { useTranslation } from "next-i18next";
import { useMemo } from "react";
import { Bar } from "react-chartjs-2";
import { colors } from "src/styles/Theme/colors";
import { LeaderboardEntity, LeaderboardTimeFrame } from "src/types/Leaderboard";

ChartJS.register(CategoryScale, BarElement, LinearScale, Tooltip, Colors, Legend);

type UsageProps = {
  stats: Partial<{ [time in LeaderboardTimeFrame]: LeaderboardEntity }> | undefined;
};

export const Usage = ({ stats }: UsageProps) => {
  const { t } = useTranslation("usage");
  const cardBg = useColorModeValue("white", "gray.700");
  const chartColor = useColorModeValue(colors.light.text, colors.dark.text);
  const accentColor = useColorModeValue("blue.500", "blue.300");

  const totalStats = stats?.total;

  const streakDays = totalStats?.streak_days ?? 0;
  const lastActivity = totalStats?.streak_last_day_date
    ? new Date(totalStats.streak_last_day_date).toLocaleDateString()
    : t("no_activity");
  const memberSince = totalStats?.base_date ? new Date(totalStats.base_date).toLocaleDateString() : "—";
  const level = totalStats?.level ?? 0;
  const score = totalStats?.leader_score ?? 0;
  const rank = totalStats?.rank ?? 0;

  const chartData = useMemo(() => {
    const timeFrames = [LeaderboardTimeFrame.day, LeaderboardTimeFrame.week, LeaderboardTimeFrame.month, LeaderboardTimeFrame.total];
    const labels = timeFrames.map((tf) => t(tf));
    const prompts = timeFrames.map((tf) => stats?.[tf]?.prompts ?? 0);
    const assistantReplies = timeFrames.map((tf) => stats?.[tf]?.replies_assistant ?? 0);
    const prompterReplies = timeFrames.map((tf) => stats?.[tf]?.replies_prompter ?? 0);
    const rankings = timeFrames.map((tf) => stats?.[tf]?.rankings_total ?? 0);
    const labels_count = timeFrames.map((tf) => (stats?.[tf]?.labels_simple ?? 0) + (stats?.[tf]?.labels_full ?? 0));

    return {
      labels,
      datasets: [
        { label: t("prompts"), data: prompts, backgroundColor: "rgba(54, 162, 235, 0.7)" },
        { label: t("assistant_replies"), data: assistantReplies, backgroundColor: "rgba(255, 159, 64, 0.7)" },
        { label: t("prompter_replies"), data: prompterReplies, backgroundColor: "rgba(75, 192, 192, 0.7)" },
        { label: t("rankings"), data: rankings, backgroundColor: "rgba(153, 102, 255, 0.7)" },
        { label: t("labels"), data: labels_count, backgroundColor: "rgba(255, 99, 132, 0.7)" },
      ],
    };
  }, [stats, t]);

  const renderTimeFrameStats = (tf: LeaderboardTimeFrame) => {
    const s = stats?.[tf];
    if (!s) return <Text color="gray.500">{t("no_data")}</Text>;

    const totalContributions = s.prompts + s.replies_assistant + s.replies_prompter + s.labels_simple + s.labels_full + s.rankings_total;

    return (
      <SimpleGrid columns={[1, 2, 3]} gap={4}>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>{t("total_contributions")}</StatLabel>
              <StatNumber color={accentColor}>{totalContributions.toLocaleString()}</StatNumber>
              <StatHelpText>{t("all_activity_types")}</StatHelpText>
            </Stat>
          </CardBody>
        </Card>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>{t("prompts")}</StatLabel>
              <StatNumber color={accentColor}>{s.prompts}</StatNumber>
              <StatHelpText>
                {t("accepted")}: {s.accepted_prompts}
              </StatHelpText>
            </Stat>
          </CardBody>
        </Card>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>{t("assistant_replies")}</StatLabel>
              <StatNumber color={accentColor}>{s.replies_assistant}</StatNumber>
              <StatHelpText>
                {t("accepted")}: {s.accepted_replies_assistant}
              </StatHelpText>
            </Stat>
          </CardBody>
        </Card>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>{t("prompter_replies")}</StatLabel>
              <StatNumber color={accentColor}>{s.replies_prompter}</StatNumber>
              <StatHelpText>
                {t("accepted")}: {s.accepted_replies_prompter}
              </StatHelpText>
            </Stat>
          </CardBody>
        </Card>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>{t("rankings")}</StatLabel>
              <StatNumber color={accentColor}>{s.rankings_total}</StatNumber>
              <StatHelpText>
                {t("good")}: {s.rankings_good}
              </StatHelpText>
            </Stat>
          </CardBody>
        </Card>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel>{t("labels")}</StatLabel>
              <StatNumber color={accentColor}>{s.labels_simple + s.labels_full}</StatNumber>
              <StatHelpText>
                {t("simple")}: {s.labels_simple} / {t("full")}: {s.labels_full}
              </StatHelpText>
            </Stat>
          </CardBody>
        </Card>
      </SimpleGrid>
    );
  };

  return (
    <Grid gap={6}>
      <Heading size="lg">{t("your_usage")}</Heading>

      <SimpleGrid columns={[1, 2, 4]} gap={4}>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel display="flex" alignItems="center" gap={2}>
                <Icon as={Flame} boxSize={4} color="orange.400" />
                {t("streak")}
              </StatLabel>
              <StatNumber color={accentColor}>{streakDays} {t("days")}</StatNumber>
              <StatHelpText>{t("current_streak")}</StatHelpText>
            </Stat>
          </CardBody>
        </Card>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel display="flex" alignItems="center" gap={2}>
                <Icon as={Activity} boxSize={4} color="green.400" />
                {t("last_active")}
              </StatLabel>
              <StatNumber fontSize="xl" color={accentColor}>{lastActivity}</StatNumber>
              <StatHelpText>{t("most_recent_activity")}</StatHelpText>
            </Stat>
          </CardBody>
        </Card>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel display="flex" alignItems="center" gap={2}>
                <Icon as={Calendar} boxSize={4} color="purple.400" />
                {t("member_since")}
              </StatLabel>
              <StatNumber fontSize="xl" color={accentColor}>{memberSince}</StatNumber>
              <StatHelpText>{t("account_created")}</StatHelpText>
            </Stat>
          </CardBody>
        </Card>
        <Card bg={cardBg}>
          <CardBody>
            <Stat>
              <StatLabel display="flex" alignItems="center" gap={2}>
                <Icon as={Trophy} boxSize={4} color="yellow.500" />
                {t("rank")}
              </StatLabel>
              <StatNumber color={accentColor}>#{rank}</StatNumber>
              <StatHelpText>
                {t("score")}: {score}
              </StatHelpText>
            </Stat>
          </CardBody>
        </Card>
      </SimpleGrid>

      <Card bg={cardBg}>
        <CardHeader>
          <Heading size="md">{t("level_progress")}</Heading>
        </CardHeader>
        <CardBody>
          <Text mb={2}>
            {t("level")} {level} / 100
          </Text>
          <Progress value={level} colorScheme="yellow" size="lg" borderRadius="md" hasStripe />
        </CardBody>
      </Card>

      <Card bg={cardBg}>
        <CardHeader>
          <Heading size="md" display="flex" alignItems="center" gap={2}>
            <Icon as={Clock} boxSize={5} />
            {t("activity_overview")}
          </Heading>
        </CardHeader>
        <CardBody>
          <Box h="300px">
            <Bar
              data={chartData}
              options={{
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: "bottom", labels: { color: chartColor } },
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
          <Heading size="md">{t("detailed_stats")}</Heading>
        </CardHeader>
        <CardBody>
          <Tabs variant="enclosed" colorScheme="blue">
            <TabList>
              <Tab>{t("day")}</Tab>
              <Tab>{t("week")}</Tab>
              <Tab>{t("month")}</Tab>
              <Tab>{t("total")}</Tab>
            </TabList>
            <TabPanels>
              <TabPanel>{renderTimeFrameStats(LeaderboardTimeFrame.day)}</TabPanel>
              <TabPanel>{renderTimeFrameStats(LeaderboardTimeFrame.week)}</TabPanel>
              <TabPanel>{renderTimeFrameStats(LeaderboardTimeFrame.month)}</TabPanel>
              <TabPanel>{renderTimeFrameStats(LeaderboardTimeFrame.total)}</TabPanel>
            </TabPanels>
          </Tabs>
        </CardBody>
      </Card>
    </Grid>
  );
};
