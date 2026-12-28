import React from "react";
import { View, Text } from "react-native";
import {
  css,
  localizedValue,
  formatDate,
  getCabinetPartyTone,
  getMemberPartyLabel,
  Pill,
  normalizeSeatName,
  parliamentarySeatCodes,
} from "./DirectoryShared";

export function PersonCard({ person, isDun = false, t }) {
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

export default function DewanRakyatMember({ person, t }) {
  return <PersonCard person={person} t={t} />;
}
