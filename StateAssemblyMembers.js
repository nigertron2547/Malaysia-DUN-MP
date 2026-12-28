import React from "react";
import { PersonCard } from "./DewanRakyatMembers";

export default function StateAssemblyMember({ person, t }) {
  return <PersonCard person={person} t={t} isDun />;
}
