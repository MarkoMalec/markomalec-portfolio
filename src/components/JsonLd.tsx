/**
 * Structured data, emitted with the HTML rather than written into the head by
 * an effect. `<` is escaped so a string inside the graph can never close the
 * script tag early.
 */
export default function JsonLd({
  data,
}: {
  data: Record<string, unknown> | null;
}) {
  if (!data) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replaceAll("<", "\\u003c"),
      }}
    />
  );
}
