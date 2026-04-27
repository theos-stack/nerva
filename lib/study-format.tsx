type NoteMetrics = {
  densityLabel: string;
  readTimeLabel: string;
  words: number;
};

export function getNoteMetrics(notes: string): NoteMetrics {
  const words = notes.trim() ? notes.trim().split(/\s+/).length : 0;
  const minutes = words > 0 ? Math.max(1, Math.round(words / 180)) : 0;

  let densityLabel = "Light";

  if (words > 220) {
    densityLabel = "Focused";
  }

  if (words > 500) {
    densityLabel = "Deep";
  }

  return {
    densityLabel,
    readTimeLabel: words ? `${minutes} min` : "0 min",
    words,
  };
}

export function formatStudyOutput(answer: string) {
  const blocks = answer
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  return blocks.map((block, index) => {
    const isListBlock =
      block.includes("\n- ") ||
      block.startsWith("- ") ||
      block.includes("\n• ") ||
      block.startsWith("• ");

    if (isListBlock) {
      const items = block
        .split("\n")
        .map((item) => item.replace(/^[-•]\s*/, "").trim())
        .filter(Boolean);

      return (
        <ul className="result-list" key={`${block}-${index}`}>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    }

    return (
      <p className="result-paragraph" key={`${block}-${index}`}>
        {block}
      </p>
    );
  });
}
