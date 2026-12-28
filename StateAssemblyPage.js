import React from "react";
import { View, Text } from "react-native";
import { css } from "./DirectoryShared";
import RepresentativeDirectory from "./RepresentativeDirectory";

function PageIntro({ t }) {
  return (
    <View style={css("section-intro")}>
      <View style={css("grow")}>
        <Text style={css("section-kicker")}>{t.dunKicker}</Text>
        <Text style={css("section-title")}>{t.dunTitle}</Text>
      </View>
      <View style={css("source-tag")}>
        <View style={css("source-dot")} />
        <Text style={css("source-text")}>{t.source}</Text>
      </View>
    </View>
  );
}

export default function StateAssemblyPage({ t }) {
  return <RepresentativeDirectory tab="DUN" t={t} PageIntro={PageIntro} />;
}
