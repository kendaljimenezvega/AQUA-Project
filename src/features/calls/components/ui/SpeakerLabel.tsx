export function SpeakerLabel({
  speaker,
  turnIndex,
}: {
  speaker: string;
  turnIndex: number;
}) {
  const normalizedSpeaker = speaker?.trim() || "";
  const isAgentOrCustomer =
    normalizedSpeaker === "Agent" ||
    normalizedSpeaker === "Customer" ||
    normalizedSpeaker.toLowerCase() === "agent" ||
    normalizedSpeaker.toLowerCase() === "customer";

  if (isAgentOrCustomer) {
    const displayLabel =
      normalizedSpeaker.charAt(0).toUpperCase() +
      normalizedSpeaker.slice(1).toLowerCase();
    return (
      <div className="text-sm text-foreground line-clamp-1">{displayLabel}</div>
    );
  }

  const speakerLabel = turnIndex % 2 === 0 ? "Speaker A" : "Speaker B";
  return <div className="text-sm text-foreground line-clamp-1">{speakerLabel}</div>;
}


