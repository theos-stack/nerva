type RenderRichTextProps = {
  value: string;
};

export function RenderRichText({ value }: RenderRichTextProps) {
  const blocks = value
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <>
      {blocks.map((block, index) => {
        const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
        const heading = lines[0]?.startsWith("## ") ? lines[0].replace("## ", "") : null;
        const bodyLines = heading ? lines.slice(1) : lines;
        const isList = bodyLines.every((line) => line.startsWith("- "));

        return (
          <section className="rich-block" key={`${block}-${index}`}>
            {heading ? <h3>{heading}</h3> : null}
            {isList ? (
              <ul>
                {bodyLines.map((line) => (
                  <li key={line}>{line.replace(/^- /, "")}</li>
                ))}
              </ul>
            ) : (
              bodyLines.map((line) => (
                <p key={line}>{line}</p>
              ))
            )}
          </section>
        );
      })}
    </>
  );
}
