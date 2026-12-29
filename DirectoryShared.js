import React from "react";
import { View, Text } from "react-native";
import parliamentData from "./data/parliament.json";

export const normalizeSeatName = (name) =>
  String(name || "")
    .trim()
    .toLocaleLowerCase()
    .replace(/\btanjong\b/g, "tanjung");
export const parliamentarySeatCodes = new Map(
  parliamentData.members.map((member) => [
    normalizeSeatName(member.seat),
    member.code,
  ]),
);
export const ALL_STATES = "__all_states__";
export const STATE_FILTER_ORDER = [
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
export const normalizeStateKey = (value) => {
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
export const MONTH_NAMES = {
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
export const formatDate = (value, language) => {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return value || "";
  const [, year, month, day] = match;
  const monthName = MONTH_NAMES[language][Number(month) - 1];
  return monthName ? `${day} ${monthName} ${year}` : value;
};
export const fmt = (n) => new Intl.NumberFormat("en-MY").format(n);
export const css = (...names) => ({
  $$css: true,
  _: names.filter(Boolean).join(" "),
});
export const unique = (xs) =>
  [...new Set(xs.filter(Boolean))].sort((a, b) =>
    String(a).localeCompare(String(b)),
  );
export const localizedValue = (value, language) =>
  value && typeof value === "object"
    ? value[language] || value.en || value.ms || ""
    : value || "";
export const localizedValues = (value) =>
  value && typeof value === "object"
    ? [value.en, value.ms].filter(Boolean)
    : [value].filter(Boolean);
export const getCabinetPartyTone = (label) => {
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
export const getAbbreviation = (value) => {
  if (!value) return "";
  const text = String(value).trim();
  const match = text.match(/\(([^()]+)\)\s*$/);
  return match ? match[1] : text;
};
export const getMemberPartyLabel = (person, language) => {
  const coalition = getAbbreviation(person.coalition);
  const partyName = localizedValue(person.party, language);
  const partyAbbreviation = partyName.match(/\(([^()]+)\)\s*$/)?.[1] || "";
  if (coalition && coalition !== "N/A" && partyAbbreviation) {
    return `${coalition}-${partyAbbreviation}`;
  }
  return partyAbbreviation || coalition;
};
export const CHART_PALETTE = [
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
export const COALITION_PALETTE = {
  PH: "#fc0303",
  BN: "#0318fc",
  PN: "#183052",
  GPS: "#ff8082",
  GRS: "#51a6f5",
  IPR: "#2f2d73",
};
export const VACANT_KEY = "__vacant__";
export const NO_COALITION_KEY = "__no_coalition__";
export const getSeatDistribution = (records, grouping) => {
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
export const COPY = {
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
    cabinetNotice: "ℹ️ Due to recent political developments, information on BN Cabinet Members are subject to change. Only Johari Abdul Ghani and Arthur Joseph Kurup are confirmed. Additionally, information on Sarawak DUN Members are incomplete and will be updated soon.",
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
    otherOfficeCabinet: "OTHER OFFICE",
    independent: "Independent",
    footerCopy: "2026 © MYWAKIL.",
    freshness: "Data last updated on 29/12/2026",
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
    cabinetNotice: "ℹ️ Berikutan perkembangan politik terkini, maklumat mengenai anggota Kabinet daripada BN tertakluk kepada perubahan. Hanya Johari Abdul Ghani dan Arthur Joseph Kurup telah disahkan. Selain itu, maklumat mengenai Ahli Dewan Undangan Negeri (ADUN) Sarawak adalah tidak lengkap dan akan dikemas kini tidak lama lagi.",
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
    otherOfficeCabinet: "PEJABAT LAIN",
    independent: "Bebas",
    footerCopy: "2026 © MYWAKIL.",
    freshness: "Data dikemas kini pada 29/12/2026",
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

export function Pill({ children, tone = "orange" }) {
  return (
    <View style={css("pill", `pill-${tone}`)}>
      <Text style={css("pill-text")}>{children}</Text>
    </View>
  );
}

export function SeatPieChart({
  title,
  records,
  distribution,
  colorByParty,
  t,
}) {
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
