import React, { useMemo, useState } from "react";
import { SafeAreaView, ScrollView, View, Text, Pressable } from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import "./App.css";
import parliamentData from "./data/parliament.json";
import dunData from "./data/dun.json";
import {
  COPY,
  css,
  unique,
  getSeatDistribution,
  COALITION_PALETTE,
  CHART_PALETTE,
  VACANT_KEY,
  NO_COALITION_KEY,
  SeatPieChart,
} from "./DirectoryShared";
import DewanRakyatPage from "./DewanRakyatPage";
import StateAssemblyPage from "./StateAssemblyPage";

export default function App() {
  const [tab, setTab] = useState("Parliament");
  const [chartGrouping, setChartGrouping] = useState("coalition");
  const [lang, setLang] = useState("en");
  const t = { ...COPY[lang], language: lang };
  const parliamentDistribution = useMemo(
    () => getSeatDistribution(parliamentData.members, chartGrouping),
    [chartGrouping],
  );
  const dunDistribution = useMemo(
    () => getSeatDistribution(dunData, chartGrouping),
    [chartGrouping],
  );
  const chartPartyKeys = unique(
    [...parliamentDistribution, ...dunDistribution]
      .map(({ key }) => key)
      .filter((key) => key !== VACANT_KEY),
  );
  const colorByParty = Object.fromEntries(
    chartPartyKeys.map((key, index) => [
      key,
      chartGrouping === "coalition"
        ? COALITION_PALETTE[key] || CHART_PALETTE[index % CHART_PALETTE.length]
        : CHART_PALETTE[index % CHART_PALETTE.length],
    ]),
  );
  colorByParty[VACANT_KEY] =
    chartGrouping === "coalition" ? "#fcfcfc" : "#a8a29c";
  colorByParty[NO_COALITION_KEY] =
    chartGrouping === "coalition" ? "#6d6f70" : "#91867c";
  const selectTab = (next) => setTab(next);
  return (
    <SafeAreaView style={css("safe")}>
      <ExpoStatusBar style="dark" />
      <ScrollView
        style={css("page-scroll")}
        keyboardShouldPersistTaps="handled"
      >
        <View style={css("page")}>
          <View style={css("header")}>
            <View style={css("brand-mark")}>
              <Text style={css("brand-mark-text")}>🏛️</Text>
            </View>
            <View style={css("brand-copy")}>
              <Text style={css("brand")}>MYWAKIL</Text>
              <Text style={css("brand-sub")}>{t.subtitle}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                lang === "en"
                  ? "Tukar bahasa ke Bahasa Melayu"
                  : "Switch language to English"
              }
              onPress={() => {
                const next = lang === "en" ? "ms" : "en";
                setLang(next);
              }}
              style={css("language-button")}
            >
              <Text style={css("language-text")}>
                {lang === "en" ? "BM" : "EN"}
              </Text>
            </Pressable>
          </View>

          {/* <View style={css("cabinet-notice")}>
            <Text style={css("cabinet-notice-text")}>{t.cabinetNotice}</Text>
          </View> */}

          <View style={css("hero")}>
            <View style={css("hero-text-wrap")}>
              <Text style={css("hero-title")}>{t.heroTitle}</Text>
              <Text style={css("hero-copy")}>{t.heroCopy}</Text>
            </View>
          </View>

          <View style={css("chart-toolbar")}>
            <Text style={css("chart-group-label")}>{t.chartGroupBy}</Text>
            <View style={css("chart-mode-switch")}>
              {["coalition", "party"].map((grouping) => (
                <Pressable
                  key={grouping}
                  accessibilityRole="button"
                  accessibilityState={{ selected: chartGrouping === grouping }}
                  onPress={() => setChartGrouping(grouping)}
                  style={css(
                    "chart-mode-button",
                    chartGrouping === grouping && "chart-mode-active",
                  )}
                >
                  <Text
                    style={css(
                      "chart-mode-text",
                      chartGrouping === grouping && "chart-mode-text-active",
                    )}
                  >
                    {grouping === "coalition"
                      ? t.chartCoalitions
                      : t.chartParties}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
          <View style={css("chart-grid")}>
            <SeatPieChart
              title={t.parliamentChartTitle}
              records={parliamentData.members}
              distribution={parliamentDistribution}
              colorByParty={colorByParty}
              t={t}
            />
            <SeatPieChart
              title={t.dunChartTitle}
              records={dunData}
              distribution={dunDistribution}
              colorByParty={colorByParty}
              t={t}
            />
          </View>

          <View style={css("tabs")}>
            {[t.parliamentTab, t.dunTab].map((name, i) => (
              <Pressable
                key={name}
                onPress={() => selectTab(i === 0 ? "Parliament" : "DUN")}
                style={css(
                  "tab",
                  tab === (i === 0 ? "Parliament" : "DUN") && "tab-active",
                )}
              >
                <Text
                  style={css(
                    "tab-num",
                    tab === (i === 0 ? "Parliament" : "DUN") &&
                      "tab-num-active",
                  )}
                >{`0${i + 1}`}</Text>
                <Text
                  style={css(
                    "tab-text",
                    tab === (i === 0 ? "Parliament" : "DUN") &&
                      "tab-text-active",
                  )}
                >
                  {name}
                </Text>
              </Pressable>
            ))}
          </View>

          {tab === "Parliament" ? (
            <DewanRakyatPage t={t} />
          ) : (
            <StateAssemblyPage t={t} />
          )}
          <View style={css("footer")}>
            <Text style={css("footer-title")}>MYWAKIL</Text>
            <Text style={css("footer-copy")}>{t.footerCopy}</Text>
            <Text style={css("footer-note")}>{t.freshness}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
