import React, { useMemo, useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import parliamentData from "./data/parliament.json";
import dunData from "./data/dun.json";
import {
  ALL_STATES,
  STATE_FILTER_ORDER,
  normalizeStateKey,
  localizedValue,
  localizedValues,
  unique,
  fmt,
  css,
} from "./DirectoryShared";
import DewanRakyatMember from "./DewanRakyatMembers";
import CabinetMember from "./CabinetMembers";
import StateAssemblyMember from "./StateAssemblyMembers";

export default function RepresentativeDirectory({ tab, t, PageIntro }) {
  const lang = t.language;
  const [query, setQuery] = useState("");
  const [stateFilter, setStateFilter] = useState(ALL_STATES);
  const [mode, setMode] = useState("Members");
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

  return (
    <>
      <PageIntro t={t} />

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
              <Text style={css("mode-text", mode === m && "mode-text-active")}>
                {m === "Members" ? t.members : t.cabinet}
              </Text>
              {m === "Members" && (
                <Text
                  style={css("mode-count", mode === m && "mode-text-active")}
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
              <CabinetMember key={`${p.member}-${i}`} person={p} t={t} />
            ) : tab === "DUN" ? (
              <StateAssemblyMember key={`${p.code}-${i}`} person={p} t={t} />
            ) : (
              <DewanRakyatMember key={`${p.code}-${i}`} person={p} t={t} />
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
    </>
  );
}
