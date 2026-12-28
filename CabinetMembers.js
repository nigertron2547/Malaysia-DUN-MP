import React from "react";
import { View, Text } from "react-native";
import {
  css,
  localizedValue,
  getCabinetPartyTone,
  Pill,
  formatDate,
} from "./DirectoryShared";

export default function CabinetMember({ person: p, t }) {
  const lang = t.language;
  return (
    
    <View style={css("person-card")}>
      <Text style={css("portfolio-text")}>{p.role?.[lang] || ""}</Text>
      <View style={css("card-top")}>
        <View style={css("grow-min")}>
          <Text style={css("person-name")} numberOfLines={2}>
            {p.member}
          </Text>
          <Text style={css("seat-line")}>
            {p.seat}
            {p.state ? `, ${localizedValue(p.state, lang)}` : ""} <br></br>
            {p.since ? `${t.sinceLabel} ${formatDate(p.since, lang)}` : ""}
          </Text>
          
        </View>
        <Pill tone={getCabinetPartyTone(p.party)}>{p.party || t.cabinet}</Pill>
      </View>
      {p.otherOffice ? 
      (<View style={css("office-box")}>
        <Text style={css("office-label")}>{t.otherOfficeCabinet}</Text>
        <Text style={css("office-text")}>{p.otherOffice?.[lang] || ""}</Text>
      </View>) : null}
    </View>
  );
}
