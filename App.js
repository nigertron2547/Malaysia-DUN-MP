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

const normalizeSeatName = (name) =>
  String(name || "")
    .trim()
    .toLocaleLowerCase()
    .replace(/\btanjong\b/g, "tanjung");
const parliamentarySeatCodes = new Map(
  parliamentData.members.map((member) => [
    normalizeSeatName(member.seat),
    member.code,
  ]),
);
const ALL_STATES = "__all_states__";
const STATE_FILTER_ORDER = [
  { key: "perlis", en: "Perlis", ms: "Perlis" },
  { key: "kedah", en: "Kedah", ms: "Kedah" },
  { key: "kelantan", en: "Kelantan", ms: "Kelantan" },
  { key: "terengganu", en: "Terengganu", ms: "Terengganu" },
  { key: "penang", en: "Penang", ms: "Pulau Pinang" },
  { key: "perak", en: "Perak", ms: "Perak" },
  { key: "pahang", en: "Pahang", ms: "Pahang" },
  { key: "selangor", en: "Selangor", ms: "Selangor" },
  { key: "kuala lumpur", en: "F.T. Kuala Lumpur", ms: "W.P. Kuala Lumpur" },
  { key: "putrajaya", en: "F.T. Putrajaya", ms: "W.P. Putrajaya" },
  { key: "negeri sembilan", en: "Negeri Sembilan", ms: "Negeri Sembilan" },
  { key: "malacca", en: "Malacca", ms: "Melaka" },
  { key: "johor", en: "Johor", ms: "Johor" },
  { key: "labuan", en: "F.T. Labuan", ms: "W.P. Labuan" },
  { key: "sabah", en: "Sabah", ms: "Sabah" },
  { key: "sarawak", en: "Sarawak", ms: "Sarawak" },
];
const normalizeStateKey = (value) => {
  const state = String(value || "")
    .trim()
    .toLocaleLowerCase()
    .replace(/\./g, "")
    .replace(/\s+/g, " ");
  if (state === "penang" || state === "pulau pinang") return "penang";
  if (state === "malacca" || state === "melaka") return "malacca";
  if (state === "wp kuala lumpur" || state === "ft kuala lumpur")
    return "kuala lumpur";
  if (state === "wp putrajaya" || state === "ft putrajaya") return "putrajaya";
  if (state === "wp labuan" || state === "ft labuan") return "labuan";
  return state;
};
const MONTH_NAMES = {
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  ms: [
    "Januari",
    "Februari",
    "Mac",
    "April",
    "Mei",
    "Jun",
    "Julai",
    "Ogos",
    "September",
    "Oktober",
    "November",
    "Disember",
  ],
};
const formatDate = (value, language) => {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return value || "";
  const [, year, month, day] = match;
  const monthName = MONTH_NAMES[language][Number(month) - 1];
  return monthName ? `${day} ${monthName} ${year}` : value;
};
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
const getMemberPartyLabel = (person, language) => {
  const coalition = getAbbreviation(person.coalition);
  const partyName = localizedValue(person.party, language);
  const partyAbbreviation = partyName.match(/\(([^()]+)\)\s*$/)?.[1] || "";
  if (coalition && coalition !== "N/A" && partyAbbreviation) {
    return `${coalition}-${partyAbbreviation}`;
  }
  return partyAbbreviation || coalition;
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
    heroTitle: "Get to know the representative who speaks up for you.",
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
    dunAllStates: "All States",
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
    portfolio: "EXCO PORTFOLIO / OTHER OFFICE",
    office: "OFFICE",
    cabinetPortfolio: "CABINET PORTFOLIO",
    independent: "Independent",
    footerCopy: "2026 © MYWAKIL.",
    freshness: "Data last updated on 16/12/2026",
    sinceLabel: "Since",
    vacatedLabel: "Vacant since",
    parliamentarySeat: "Parliamentary seat",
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
    dunAllStates: "Semua Negeri",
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
    portfolio: "PORTFOLIO EXCO / PEJABAT LAIN",
    office: "JAWATAN",
    cabinetPortfolio: "PORTFOLIO KABINET",
    independent: "Bebas",
    footerCopy: "2026 © MYWAKIL.",
    freshness: "Data dikemas kini pada 16/12/2026",
    sinceLabel: "Sejak",
    vacatedLabel: "Dikosongkan sejak",
    parliamentarySeat: "Kawasan Parlimen",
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
              ? `${t.sinceLabel} ${formatDate(person.elected, t.language)}`
              : person.vacated
                ? `${t.vacatedLabel} ${formatDate(person.vacated, t.language)}`
                : ""}
            <br />
          </Text>
          {isDun && person.parliamentarySeat ? (
            <Text style={css("seat-line", "parliamentary-seat")}>
              {t.parliamentarySeat}:{" "}
              {parliamentarySeatCodes.has(
                normalizeSeatName(person.parliamentarySeat),
              )
                ? `${parliamentarySeatCodes.get(normalizeSeatName(person.parliamentarySeat))} `
                : ""}
              {localizedValue(person.parliamentarySeat, t.language)}
            </Text>
          ) : null}
        </View>
        <Pill
          tone={getCabinetPartyTone(
            person.coalition && person.coalition !== "N/A"
              ? person.coalition
              : person.party,
          )}
        >
          {getMemberPartyLabel(person, t.language)}
        </Pill>
      </View>
      <View style={css("card-rule")} />
      <View style={css("meta-row")}>
        <View style={css("grow")}>
          <Text style={css("meta-label")}>{t.party}</Text>
          <Text style={css("meta-value")}>
            {localizedValue(person.party, t.language)}
          </Text>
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
  const [stateFilter, setStateFilter] = useState(ALL_STATES);
  const [mode, setMode] = useState("Members");
  const [chartGrouping, setChartGrouping] = useState("coalition");
  const [lang, setLang] = useState("en");
  const t = { ...COPY[lang], language: lang };
  const data = tab === "Parliament" ? parliamentData.members : dunData;
  const cabinet = parliamentData.cabinet;
  const states = useMemo(() => {
    const present = new Set(
      data.map((person) =>
        normalizeStateKey(localizedValue(person.state, lang)),
      ),
    );
    return [
      {
        key: ALL_STATES,
        label: tab === "Parliament" ? t.allStates : t.dunAllStates,
      },
      ...STATE_FILTER_ORDER.filter(({ key }) => present.has(key)).map(
        (state) => ({ key: state.key, label: state[lang] }),
      ),
    ];
  }, [data, lang, tab, t.allStates, t.dunAllStates]);
  const selectedStateLabel =
    states.find(({ key }) => key === stateFilter)?.label || t.representatives;
  const displayed = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter(
      (p) =>
        (stateFilter === ALL_STATES ||
          normalizeStateKey(localizedValue(p.state, lang)) === stateFilter) &&
        (!q ||
          [
            p.member,
            p.seat,
            ...localizedValues(p.parliamentarySeat),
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
  }, [data, lang, query, stateFilter]);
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
    setStateFilter(ALL_STATES);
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
                    setStateFilter(ALL_STATES);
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
            <View style={css("filters")}>
              {states.map((state) => (
                <Pressable
                  key={state.key}
                  onPress={() => setStateFilter(state.key)}
                  style={css(
                    "filter-chip",
                    stateFilter === state.key && "filter-chip-active",
                  )}
                >
                  <Text
                    style={css(
                      "filter-text",
                      stateFilter === state.key && "filter-text-active",
                    )}
                  >
                    {state.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <View style={css("list-heading")}>
            <View>
              <Text style={css("list-title")}>
                {tab === "Parliament" && mode === "Cabinet"
                  ? t.cabinetTitle
                  : stateFilter === ALL_STATES
                    ? tab === "Parliament"
                      ? t.allStates
                      : t.dunAllStates
                    : selectedStateLabel}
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
