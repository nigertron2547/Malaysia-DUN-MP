import React, { useMemo, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TextInput,
  Pressable,
} from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import "./App.css";
import parliamentData from "./data/parliament.json";
import dunData from "./data/dun.json";

const fmt = (n) => new Intl.NumberFormat("en-MY").format(n);
const css = (...names) => ({ $$css: true, _: names.filter(Boolean).join(" ") });
const unique = (xs) =>
  [...new Set(xs.filter(Boolean))].sort((a, b) =>
    String(a).localeCompare(String(b)),
  );
const localizedValue = (value, language) =>
  value && typeof value === "object"
    ? value[language] || value.en || value.ms || ""
    : value || "";
const localizedValues = (value) =>
  value && typeof value === "object"
    ? [value.en, value.ms].filter(Boolean)
    : [value].filter(Boolean);
const getCabinetPartyTone = (label) => {
  const party = String(label || "").toUpperCase();
  if (party.includes("PH")) return "ph";
  if (party.includes("BN")) return "bn";
  if (party.includes("PN")) return "pn";
  if (party.includes("IND")) return "ind";
  if (party.includes("GPS")) return "gps";
  if (party.includes("GRS")) return "grs";
  if (party.includes("WARISAN")) return "warisan";
  if (party.includes("KDM")) return "kdm";
  if (party.includes("STAR")) return "star";
  if (party.includes("PBM")) return "pbm";
  if (party.includes("MUDA")) return "muda";
  return "green";
};
const getAbbreviation = (value) => {
  if (!value) return "";
  const text = String(value).trim();
  const match = text.match(/\(([^()]+)\)\s*$/);
  return match ? match[1] : text;
};
const getMemberPartyLabel = (person) => {
  const coalition = getAbbreviation(person.coalition);
  const party = getAbbreviation(person.party);
  if (coalition && coalition !== "N/A" && party) {
    return `${coalition}-${party}`;
  }
  return party || coalition;
};
const CHART_PALETTE = [
  "#c65e36",
  "#376da5",
  "#d4a14e",
  "#3e7559",
  "#9b5c82",
  "#718a3f",
  "#7d65a3",
  "#d2784f",
  "#4a9290",
  "#ad7c3b",
  "#52718b",
  "#bd6d71",
  "#778a9e",
  "#a18456",
  "#687849",
  "#936e5c",
  "#6c6d9d",
  "#bb8d32",
  "#54877a",
  "#a65c47",
];
const COALITION_PALETTE = {
  PH: "#fc0303",
  BN: "#0318fc",
  PN: "#183052",
  GPS: "#ff8082",
  GRS: "#51a6f5",
  IPR: "#2f2d73",
};
const VACANT_KEY = "__vacant__";
const NO_COALITION_KEY = "__no_coalition__";
const getSeatDistribution = (records, grouping) => {
  const counts = new Map();
  records.forEach((person) => {
    const name = String(person.member || "").trim();
    const vacant =
      !name || /^(n\/a|vacant)$/i.test(name) || Boolean(person.vacated);
    const party = getAbbreviation(person.party);
    const coalition = getAbbreviation(person.coalition);
    const key = vacant
      ? VACANT_KEY
      : grouping === "coalition"
        ? coalition && coalition !== "N/A"
          ? coalition
          : NO_COALITION_KEY
        : party && party !== "N/A"
          ? party
          : "IND";
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  return [...counts.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => {
      if (a.key === VACANT_KEY) return 1;
      if (b.key === VACANT_KEY) return -1;
      return b.count - a.count || a.key.localeCompare(b.key);
    });
};
const COPY = {
  en: {
    subtitle: "YOUR ELECTED REPRESENTATIVES, IN ONE PLACE.",
    eyebrow: "THE PEOPLE’S REPRESENTATIVES",
    heroTitle: "Know who is your representative.",
    heroCopy:
      "Explore the members of Malaysia’s Parliament and State Legislative Assemblies.",
    heroFoot: "A clearer view of representation",
    parliamentTab: "Dewan Rakyat",
    dunTab: "State Assemblies",
    parliamentKicker: "THE 15TH DEWAN RAKYAT (19 DECEMBER 2022 - PRESENT)",
    dunKicker: "STATE LEGISLATIVE ASSEMBLIES",
    parliamentTitle: "Information on the Members of the Dewan Rakyat",
    dunTitle: "Information on the Members of the DUN",
    members: "Members",
    cabinet: "Cabinet",
    mpCount: "MEMBERS OF PARLIAMENT",
    dunCount: "ASSEMBLY MEMBERS",
    seats: "ELECTORAL SEATS",
    assemblies: "STATE ASSEMBLIES",
    cabinetPosts: "CABINET POSTS",
    partyLabels: "PARTIES",
    searchCabinet: "Search ministers, roles, party...",
    search: "Search by name, seat, party or state...",
    allStates: "All States and Federal Territories",
    cabinetTitle: "Cabinet of Malaysia",
    representative: "Representative",
    representatives: "Representatives",
    record: "record",
    records: "records",
    matching: "matching",
    noResults: "No representatives found",
    trySearch: "Try another name, seat or state.",
    party: "PARTY",
    coalition: "COALITION",
    portfolio: "PORTFOLIO / OTHER OFFICE",
    office: "OFFICE",
    cabinetPortfolio: "CABINET PORTFOLIO",
    independent: "Independent",
    footerCopy: "2026 © MYWAKIL.",
    freshness: "Data last updated on 13/12/2026",
    sinceLabel: "Since",
    vacatedLabel: "Vacated since",
    parliamentChartTitle: "Dewan Rakyat seats by party",
    dunChartTitle: "State Assembly seats by party",
    chartVacant: "Vacant",
    chartSeats: "seats",
    chartGroupBy: "GROUP BY",
    chartCoalitions: "Coalitions",
    chartParties: "Individual parties",
    chartNoCoalition: "No coalition",
  },
  ms: {
    subtitle: "WAKIL-WAKIL RAKYAT PILIHAN ANDA, DI SATU TEMPAT.",
    eyebrow: "WAKIL RAKYAT ANDA",
    heroTitle: "Kenali wakil yang bersuara untuk anda.",
    heroCopy:
      "Terokai ahli Dewan Rakyat dan Dewan Undangan Negeri di seluruh Malaysia.",
    heroFoot: "Kenali perwakilan dengan lebih jelas",
    parliamentTab: "Dewan Rakyat",
    dunTab: "Dewan Undangan Negeri",
    parliamentKicker: "DEWAN RAKYAT KE-15 (19 DISEMBER 2022 - KINI)",
    dunKicker: "DEWAN UNDANGAN NEGERI",
    parliamentTitle: "Maklumat Ahli-ahli Dewan Rakyat",
    dunTitle: "Maklumat Ahli-ahli Dewan Undangan Negeri",
    members: "Ahli",
    cabinet: "Kabinet",
    mpCount: "AHLI PARLIMEN",
    dunCount: "AHLI DEWAN UNDANGAN NEGERI",
    seats: "KERUSI PILIHAN RAYA",
    assemblies: "DEWAN UNDANGAN NEGERI",
    cabinetPosts: "JAWATAN KABINET",
    partyLabels: "PARTI",
    searchCabinet: "Cari menteri, jawatan atau parti...",
    search: "Cari nama, kawasan, parti atau negeri...",
    allStates: "Semua Negeri dan Wilayah Persekutuan",
    cabinetTitle: "Kabinet Malaysia",
    representative: "Wakil rakyat",
    representatives: "Wakil rakyat",
    record: "rekod",
    records: "rekod",
    matching: "sepadan dengan",
    noResults: "Tiada wakil ditemui",
    trySearch: "Cuba nama, kawasan atau negeri lain.",
    party: "PARTI",
    coalition: "GABUNGAN",
    portfolio: "PORTFOLIO / PEJABAT LAIN",
    office: "JAWATAN",
    cabinetPortfolio: "PORTFOLIO KABINET",
    independent: "Bebas",
    footerCopy: "2026 © MYWAKIL.",
    freshness: "Data dikemas kini pada 13/12/2026",
    sinceLabel: "Sejak",
    vacatedLabel: "Dikosongkan sejak",
    parliamentChartTitle: "Kerusi Dewan Rakyat mengikut parti",
    dunChartTitle: "Kerusi Dewan Undangan Negeri mengikut parti",
    chartVacant: "Kosong",
    chartSeats: "kerusi",
    chartGroupBy: "KUMPULAN MENGIKUT",
    chartCoalitions: "Gabungan",
    chartParties: "Parti individu",
    chartNoCoalition: "Tiada gabungan",
  },
};

function Pill({ children, tone = "orange" }) {
  return (
    <View style={css("pill", `pill-${tone}`)}>
      <Text style={css("pill-text")}>{children}</Text>
    </View>
  );
}

function SeatPieChart({ title, records, distribution, colorByParty, t }) {
  const total = records.length;
  let angle = 0;
  const slices = distribution
    .map(({ key, count }) => {
      const start = angle;
      angle += (count / total) * 100;
      const color = colorByParty[key];
      return `${color} ${start}% ${angle}%`;
    })
    .join(", ");

  return (
    <View style={css("chart-card")}>
      <Text style={css("chart-title")}>{title}</Text>
      <View style={css("chart-content")}>
        <View
          accessibilityRole="img"
          accessibilityLabel={title}
          style={[
            css("pie-chart"),
            { backgroundImage: `conic-gradient(${slices})` },
          ]}
        />
        <View style={css("chart-legend")}>
          {distribution.map(({ key, count }) => {
            const percent = ((count / total) * 100).toFixed(1);
            const label =
              key === VACANT_KEY
                ? t.chartVacant
                : key === NO_COALITION_KEY
                  ? t.chartNoCoalition
                  : key;
            return (
              <View key={key} style={css("chart-legend-item")}>
                <View
                  style={[
                    css("chart-swatch"),
                    { backgroundColor: colorByParty[key] },
                  ]}
                />
                <Text style={css("chart-legend-label")} numberOfLines={1}>
                  {label}
                </Text>
                <Text style={css("chart-legend-count")}>
                  {fmt(count)} · {percent}%
                </Text>
              </View>
            );
          })}
        </View>
      </View>
      <Text style={css("chart-total")}>
        {fmt(total)} {t.chartSeats}
      </Text>
    </View>
  );
}

function PersonCard({ person, isDun = false, t }) {
  const roleText = isDun
    ? localizedValue(person.office, t.language)
    : localizedValue(person.role, t.language);
  return (
    <View style={css("person-card")}>
      <View style={css("card-top")}>
        <View style={css("grow-min")}>
          <Text style={css("person-name")} numberOfLines={2}>
            {person.member}
          </Text>
          <Text style={css("seat-line")}>
            {person.code} {person.seat}
            {person.state
              ? `, ${localizedValue(person.state, t.language)} `
              : ""}{" "}
            <br />
            {person.elected
              ? `${t.sinceLabel} ${person.elected}`
              : person.vacated
                ? `${t.vacatedLabel} ${person.vacated}`
                : ""}
          </Text>
        </View>
        <Pill
          tone={getCabinetPartyTone(
            person.coalition && person.coalition !== "N/A"
              ? person.coalition
              : person.party,
          )}
        >
          {getMemberPartyLabel(person)}
        </Pill>
      </View>
      <View style={css("card-rule")} />
      <View style={css("meta-row")}>
        <View style={css("grow")}>
          <Text style={css("meta-label")}>{t.party}</Text>
          <Text style={css("meta-value")}>{person.party || t.independent}</Text>
        </View>
        {person.coalition ? (
          <View style={css("grow")}>
            <Text style={css("meta-label")}>{t.coalition}</Text>
            <Text style={css("meta-value")} numberOfLines={1}>
              {person.coalition}
            </Text>
          </View>
        ) : null}
      </View>
      {roleText ? (
        <View style={css("office-box")}>
          <Text style={css("office-label")}>
            {isDun ? t.portfolio : t.office}
          </Text>
          <Text style={css("office-text")} numberOfLines={3}>
            {roleText}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export default function App() {
  const [tab, setTab] = useState("Parliament");
  const [query, setQuery] = useState("");
  const [stateFilter, setStateFilter] = useState(
    "All States and Federal Territories",
  );
  const [mode, setMode] = useState("Members");
  const [chartGrouping, setChartGrouping] = useState("coalition");
  const [lang, setLang] = useState("en");
  const t = { ...COPY[lang], language: lang };
  const data = tab === "Parliament" ? parliamentData.members : dunData;
  const cabinet = parliamentData.cabinet;
  const states = useMemo(
    () => [
      t.allStates,
      ...unique(data.map((p) => localizedValue(p.state, lang))),
    ],
    [data, lang, t.allStates],
  );
  const displayed = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter(
      (p) =>
        (stateFilter === t.allStates ||
          localizedValue(p.state, lang) === stateFilter) &&
        (!q ||
          [
            p.member,
            p.seat,
            ...localizedValues(p.state),
            p.party,
            p.code,
            p.coalition,
            p.role?.en,
            p.role?.ms,
            ...localizedValues(p.office),
          ]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(q))),
    );
  }, [data, lang, query, stateFilter, t.allStates]);
  const partyCount = unique(data.map((p) => p.party)).length;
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
  const visible =
    tab === "Parliament" && mode === "Cabinet"
      ? cabinet.filter(
          (p) =>
            !query ||
            [
              p.member,
              p.role?.en,
              p.role?.ms,
              p.otherOffice?.en,
              p.otherOffice?.ms,
              p.party,
              p.seat,
            ]
              .filter(Boolean)
              .some((v) =>
                String(v).toLowerCase().includes(query.toLowerCase()),
              ),
        )
      : displayed;

  const selectTab = (next) => {
    setTab(next);
    setMode("Members");
    setStateFilter(t.allStates);
    setQuery("");
  };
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
                setStateFilter((current) => {
                  if (current === COPY[lang].allStates)
                    return COPY[next].allStates;
                  const selectedState = data.find(
                    (person) => localizedValue(person.state, lang) === current,
                  );
                  return selectedState
                    ? localizedValue(selectedState.state, next)
                    : COPY[next].allStates;
                });
              }}
              style={css("language-button")}
            >
              <Text style={css("language-text")}>
                {lang === "en" ? "BM" : "EN"}
              </Text>
            </Pressable>
          </View>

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

          <View style={css("section-intro")}>
            <View style={css("grow")}>
              <Text style={css("section-kicker")}>
                {tab === "Parliament" ? t.parliamentKicker : t.dunKicker}
              </Text>
              <Text style={css("section-title")}>
                {tab === "Parliament" ? t.parliamentTitle : t.dunTitle}
              </Text>
            </View>
            <View style={css("source-tag")}>
              <View style={css("source-dot")} />
              <Text style={css("source-text")}>{t.source}</Text>
            </View>
          </View>

          {tab === "Parliament" ? (
            <View style={css("mode-switch")}>
              {["Members", "Cabinet"].map((m) => (
                <Pressable
                  onPress={() => {
                    setMode(m);
                    setStateFilter(t.allStates);
                  }}
                  key={m}
                  style={css("mode-button", mode === m && "mode-active")}
                >
                  <Text
                    style={css("mode-text", mode === m && "mode-text-active")}
                  >
                    {m === "Members" ? t.members : t.cabinet}
                  </Text>
                  {m === "Members" && (
                    <Text
                      style={css(
                        "mode-count",
                        mode === m && "mode-text-active",
                      )}
                    >
                      {fmt(parliamentData.members.length)}
                    </Text>
                  )}
                </Pressable>
              ))}
            </View>
          ) : null}

          <View style={css("stats")}>
            <View style={css("stat")}>
              <Text style={css("stat-value")}>
                {fmt(
                  tab === "Parliament"
                    ? parliamentData.members.length
                    : dunData.length,
                )}
              </Text>
              <Text style={css("stat-label")}>
                {tab === "Parliament" ? t.mpCount : t.dunCount}
              </Text>
            </View>
            <View style={css("stat-divider")} />
            <View style={css("stat")}>
              <Text style={css("stat-value")}>
                {tab === "Parliament"
                  ? "222"
                  : String(unique(dunData.map((p) => p.state)).length).padStart(
                      2,
                      "0",
                    )}
              </Text>
              <Text style={css("stat-label")}>
                {tab === "Parliament" ? t.seats : t.assemblies}
              </Text>
            </View>
            <View style={css("stat-divider")} />
            <View style={css("stat")}>
              <Text style={css("stat-value")}>
                {mode === "Cabinet" && tab === "Parliament"
                  ? fmt(cabinet.length)
                  : String(partyCount).padStart(2, "0")}
              </Text>
              <Text style={css("stat-label")}>
                {mode === "Cabinet" && tab === "Parliament"
                  ? t.cabinetPosts
                  : t.partyLabels}
              </Text>
            </View>
          </View>

          <View style={css("search-wrap")}>
            <Text style={css("search-icon")}>⌕</Text>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={
                tab === "Parliament" && mode === "Cabinet"
                  ? t.searchCabinet
                  : t.search
              }
              placeholderTextColor="#A89989"
              style={css("search")}
            />
          </View>
          {!(tab === "Parliament" && mode === "Cabinet") ? (
            <ScrollView
              horizontal
              style={css("filters")}
              showsHorizontalScrollIndicator={false}
            >
              {states.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setStateFilter(s)}
                  style={css(
                    "filter-chip",
                    stateFilter === s && "filter-chip-active",
                  )}
                >
                  <Text
                    style={css(
                      "filter-text",
                      stateFilter === s && "filter-text-active",
                    )}
                  >
                    {s}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : null}

          <View style={css("list-heading")}>
            <View>
              <Text style={css("list-title")}>
                {tab === "Parliament" && mode === "Cabinet"
                  ? t.cabinetTitle
                  : stateFilter === t.allStates
                    ? t.representatives
                    : stateFilter}
              </Text>
              <Text style={css("list-sub")}>
                {fmt(visible.length)}{" "}
                {visible.length === 1 ? t.representative : t.representatives}{" "}
                {query ? `${t.matching} “${query}”` : ""}
              </Text>
            </View>
            <Text style={css("sort-label")}>{t.sort}</Text>
          </View>
          {visible.length ? (
            <View style={css("grid")}>
              {visible.map((p, i) =>
                tab === "Parliament" && mode === "Cabinet" ? (
                  <View key={`${p.member}-${i}`} style={css("person-card")}>
                    <View style={css("card-top")}>
                      <View style={css("grow-min")}>
                        <Text style={css("person-name")} numberOfLines={2}>
                          {p.member}
                        </Text>
                        <Text style={css("seat-line")}>
                          {p.seat}
                          {p.state ? `, ${localizedValue(p.state, lang)}` : ""}
                        </Text>
                      </View>
                      <Pill tone={getCabinetPartyTone(p.party)}>
                        {p.party || t.cabinet}
                      </Pill>
                    </View>
                    <View style={css("office-box")}>
                      <Text style={css("office-label")}>
                        {t.cabinetPortfolio}
                      </Text>
                      <Text style={css("office-text")}>
                        {p.role?.[lang] || ""}
                      </Text>
                      {p.otherOffice ? (
                        <Text style={css("office-text")}>
                          {p.otherOffice?.[lang] || ""}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                ) : (
                  <PersonCard
                    key={`${p.code}-${i}`}
                    person={p}
                    isDun={tab === "DUN"}
                    t={t}
                  />
                ),
              )}
            </View>
          ) : (
            <View style={css("empty")}>
              <Text style={css("empty-icon")}>⌕</Text>
              <Text style={css("empty-title")}>{t.noResults}</Text>
              <Text style={css("empty-copy")}>{t.trySearch}</Text>
            </View>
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
